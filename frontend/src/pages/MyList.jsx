import { useState } from 'react';
import { Nav } from 'react-bootstrap';
import MovieGrid from '../components/MovieGrid';
import { useMovies } from '../context/MoviesContext';

const TABS = [
  ['WATCHLIST', 'Watchlist'],
  ['WATCHING', 'Watching'],
  ['WATCHED', 'Watched'],
  ['FAVORITE', 'Favourites'],
];

export default function MyList() {
  const { movies, entry } = useMovies();
  const [tab, setTab] = useState('WATCHLIST');
  const inTab = (key) => movies.filter((m) =>
    key === 'FAVORITE' ? entry(m.imdbId).favorite : entry(m.imdbId).status === key);

  return (
    <section className="page">
      <h2>My List</h2>
      <Nav variant="pills" className="mb-4" activeKey={tab} onSelect={setTab}>
        {TABS.map(([key, label]) => (
          <Nav.Item key={key}><Nav.Link eventKey={key}>{label} ({inTab(key).length})</Nav.Link></Nav.Item>
        ))}
      </Nav>
      <MovieGrid movies={inTab(tab)} empty="Nothing here yet. Add movies from the Movies page." />
    </section>
  );
}
