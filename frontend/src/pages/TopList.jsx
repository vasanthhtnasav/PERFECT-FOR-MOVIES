import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from 'react-bootstrap';
import api, { errorText } from '../api/client';
import Poster from '../components/Poster';
import { year } from '../utils';

export default function TopList() {
  const [top, setTop] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/v1/movies/top')
      .then(({ data }) => setTop(data))
      .catch((err) => setError(errorText(err, 'Could not load the top list')));
  }, []);

  return (
    <section className="page">
      <h2>Top Rated</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {top?.length === 0 && <p className="text-secondary">No ratings yet. Open a movie and write the first review.</p>}
      <ol className="top-list">
        {top?.map((m, i) => (
          <li key={m.imdbId}>
            <Link to={`/movie/${m.imdbId}`}>
              <span className="rank">{i + 1}</span>
              <Poster movie={m} className="thumb" />
              <span className="name">{m.title} <small>{year(m)}</small></span>
              <span className="gold">★ {m.averageRating}</span>
              <small>{m.reviewCount} {m.reviewCount === 1 ? 'review' : 'reviews'}</small>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
