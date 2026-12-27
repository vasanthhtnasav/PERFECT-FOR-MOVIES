import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faHeart, faPlus, faStar } from '@fortawesome/free-solid-svg-icons';
import { useMovies } from '../context/MoviesContext';
import { STATUS_LABELS, year } from '../utils';
import Poster from './Poster';

export default function MovieCard({ movie }) {
  const { entry, update } = useMovies();
  const { favorite, status } = entry(movie.imdbId);
  const listed = status !== 'NONE';

  return (
    <article className="movie-card">
      <Link to={`/movie/${movie.imdbId}`}><Poster movie={movie} /></Link>
      <div className="card-actions">
        <button className={favorite ? 'on' : ''} aria-pressed={favorite}
          title={favorite ? 'Remove from favourites' : 'Add to favourites'}
          onClick={() => update(movie.imdbId, { favorite: !favorite })}>
          <FontAwesomeIcon icon={faHeart} />
        </button>
        <button className={listed ? 'on' : ''} aria-pressed={listed}
          title={listed ? `${STATUS_LABELS[status]}: click to remove` : 'Add to watchlist'}
          onClick={() => update(movie.imdbId, { status: listed ? 'NONE' : 'WATCHLIST' })}>
          <FontAwesomeIcon icon={listed ? faCheck : faPlus} />
        </button>
      </div>
      <h3><Link to={`/movie/${movie.imdbId}`}>{movie.title}</Link></h3>
      <p>
        {year(movie)}
        {movie.reviewCount > 0 && <span className="gold"> <FontAwesomeIcon icon={faStar} /> {movie.averageRating}</span>}
      </p>
    </article>
  );
}
