import MovieCard from './MovieCard';

export default function MovieGrid({ movies, empty = 'No movies found.' }) {
  if (!movies.length) return <p className="text-secondary">{empty}</p>;
  return <div className="movies-grid">{movies.map((m) => <MovieCard key={m.imdbId} movie={m} />)}</div>;
}
