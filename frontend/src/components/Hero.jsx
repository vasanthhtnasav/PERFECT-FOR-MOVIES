import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Poster from './Poster';

export default function Hero({ movies }) {
  const [index, setIndex] = useState(0);
  const count = movies.length;
  const step = (by) => setIndex((i) => (i + by + count) % count);

  // Restarts after every change, so the timer never uses an old movie count.
  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearTimeout(timer);
  }, [index, count]);

  if (!count) return null;
  const movie = movies[index % count];

  return (
    <section className="hero">
      {movie.backdrops[0] && <div className="hero-backdrop" style={{ backgroundImage: `url("${movie.backdrops[0]}")` }} />}
      <div className="hero-content" key={movie.imdbId}>
        <Poster movie={movie} className="hero-poster" />
        <div className="hero-info">
          <h1>{movie.title}</h1>
          <p>{movie.overview}</p>
          <Link to={`/movie/${movie.imdbId}`} className="hero-cta">View movie</Link>
        </div>
      </div>
      <button className="hero-nav prev" onClick={() => step(-1)} aria-label="Previous movie">
        <FontAwesomeIcon icon={faChevronLeft} />
      </button>
      <button className="hero-nav next" onClick={() => step(1)} aria-label="Next movie">
        <FontAwesomeIcon icon={faChevronRight} />
      </button>
    </section>
  );
}
