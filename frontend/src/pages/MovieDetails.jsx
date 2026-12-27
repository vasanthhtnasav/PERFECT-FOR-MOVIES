import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import ReactPlayer from 'react-player/youtube';
import api, { errorText } from '../api/client';
import Poster from '../components/Poster';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MoviesContext';
import { STATUS_LABELS, year, youTubeId } from '../utils';

export default function MovieDetails() {
  const { imdbId } = useParams();
  const { username } = useAuth();
  const { movies, entry, update, refreshMovies } = useMovies();
  const movie = movies.find((m) => m.imdbId === imdbId);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(8);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get(`/api/v1/movies/${imdbId}/reviews`);
    setReviews(data);
    const mine = data.find((r) => r.username === username);
    setRating(mine?.rating ?? 8);
    setBody(mine?.body ?? '');
  }, [imdbId, username]);

  useEffect(() => {
    setReviews([]);
    setError('');
    load().catch((err) => setError(errorText(err, 'Could not load reviews')));
  }, [load]);

  if (!movie) return <p className="center">Movie not found. <Link to="/movies">See all movies</Link></p>;

  const run = async (action, failure) => {
    setSaving(true);
    setError('');
    try {
      await action();
      await Promise.all([load(), refreshMovies()]);
    } catch (err) {
      setError(errorText(err, failure));
    } finally {
      setSaving(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() => api.post('/api/v1/reviews', { imdbId, rating, reviewBody: body }), 'Could not save your review');
  };

  const { favorite, status } = entry(imdbId);
  const trailer = youTubeId(movie.trailerLink);
  const hasMine = reviews.some((r) => r.username === username);

  return (
    <section className="page">
      <div className="details">
        <Poster movie={movie} />
        <div>
          <h1>{movie.title}</h1>
          <p className="text-secondary">{[year(movie), ...movie.genres].filter(Boolean).join(' · ')}</p>
          <p className="gold">{movie.reviewCount ? `★ ${movie.averageRating} / 10 (${movie.reviewCount})` : 'Not rated yet'}</p>
          <p>{movie.overview}</p>
          <div className="filters">
            <Form.Select aria-label="Tracking status" value={status}
              onChange={(e) => update(imdbId, { status: e.target.value })}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Form.Select>
            <Button variant={favorite ? 'warning' : 'outline-warning'} aria-pressed={favorite}
              onClick={() => update(imdbId, { favorite: !favorite })}>
              {favorite ? '♥ Favourite' : '♡ Add to favourites'}
            </Button>
          </div>
          {!trailer && (
            <a className="hero-cta" target="_blank" rel="noreferrer"
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} ${year(movie)} trailer`)}`}>
              Find trailer on YouTube
            </a>
          )}
        </div>
      </div>

      {trailer && (
        <div className="player">
          <ReactPlayer url={`https://www.youtube.com/watch?v=${trailer}`} controls width="100%" height="100%" />
        </div>
      )}

      <h2 className="mt-5">Reviews</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={submit} className="review-form">
        <Form.Label htmlFor="rating">Your rating</Form.Label>
        <Form.Select id="rating" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 10</option>)}
        </Form.Select>
        <Form.Control as="textarea" rows={3} maxLength={2000} className="my-2" aria-label="Your review"
          placeholder="What did you think? (optional)" value={body} onChange={(e) => setBody(e.target.value)} />
        <Button type="submit" variant="warning" disabled={saving}>{hasMine ? 'Update review' : 'Post review'}</Button>
      </Form>

      {reviews.map((r) => (
        <div className="review" key={r.id}>
          <strong>{r.username}</strong> <span className="gold">★ {r.rating}</span>
          <small className="text-secondary"> {new Date(r.updatedAt).toLocaleDateString()}</small>
          <p>{r.body}</p>
          {r.username === username && (
            <Button size="sm" variant="outline-danger" disabled={saving}
              onClick={() => run(() => api.delete(`/api/v1/reviews/${r.id}`), 'Could not delete')}>
              Delete
            </Button>
          )}
        </div>
      ))}
    </section>
  );
}
