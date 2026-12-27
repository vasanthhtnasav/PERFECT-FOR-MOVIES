import { Form } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';
import { useMovies } from '../context/MoviesContext';

const SORTS = {
  title: (a, b) => a.title.localeCompare(b.title),
  newest: (a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''),
  rating: (a, b) => b.averageRating - a.averageRating,
};

export default function Browse() {
  const { movies } = useMovies();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const genre = params.get('genre') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'title';

  const change = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value); else next.delete(name);
    setParams(next);
  };

  const genres = [...new Set(movies.flatMap((m) => m.genres))].sort();
  const needle = q.toLowerCase();
  const found = movies
    .filter((m) => !genre || m.genres.includes(genre))
    .filter((m) => [m.title, ...m.genres].some((text) => text.toLowerCase().includes(needle)))
    .sort(SORTS[sort]);

  return (
    <section className="page">
      <h2>{q ? `Results for "${q}"` : 'All Movies'}</h2>
      <div className="filters">
        <Form.Select aria-label="Genre" value={genre} onChange={(e) => change('genre', e.target.value)}>
          <option value="">All genres</option>
          {genres.map((g) => <option key={g}>{g}</option>)}
        </Form.Select>
        <Form.Select aria-label="Sort by" value={sort} onChange={(e) => change('sort', e.target.value)}>
          <option value="title">Title A to Z</option>
          <option value="newest">Newest first</option>
          <option value="rating">Highest rated</option>
        </Form.Select>
      </div>
      <MovieGrid movies={found} />
    </section>
  );
}
