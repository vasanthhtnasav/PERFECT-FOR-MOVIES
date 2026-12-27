import Hero from '../components/Hero';
import MovieGrid from '../components/MovieGrid';
import { useMovies } from '../context/MoviesContext';

export default function Home() {
  const { movies } = useMovies();
  return (
    <>
      <Hero movies={movies.slice(0, 5)} />
      <section className="page">
        <h2>Featured Movies</h2>
        <MovieGrid movies={movies} />
      </section>
    </>
  );
}
