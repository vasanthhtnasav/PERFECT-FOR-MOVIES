import { useState } from 'react';

/** Shows the poster image, or the title when there is no image. */
export default function Poster({ movie, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (movie.poster && !failed) {
    return <img className={`poster ${className}`} src={movie.poster} alt={movie.title} onError={() => setFailed(true)} />;
  }
  return <div className={`poster poster-empty ${className}`}><span>{movie.title}</span></div>;
}
