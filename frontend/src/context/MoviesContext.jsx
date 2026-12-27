import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert, Spinner } from 'react-bootstrap';
import api, { errorText } from '../api/client';

const MoviesContext = createContext(null);
const EMPTY = { favorite: false, status: 'NONE' };

/** Movies and the user's own library, shared by every page. */
export function MoviesProvider({ children }) {
  const [movies, setMovies] = useState([]);
  const [library, setLibrary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshMovies = useCallback(async () => {
    const { data } = await api.get('/api/v1/movies/all');
    setMovies(data);
  }, []);

  useEffect(() => {
    Promise.all([refreshMovies(), api.get('/api/v1/me/library')])
      .then(([, { data }]) => setLibrary(Object.fromEntries(data.map((e) => [e.imdbId, e]))))
      .catch((err) => setError(errorText(err, 'Failed to load movies')))
      .finally(() => setLoading(false));
  }, [refreshMovies]);

  const entry = (imdbId) => library[imdbId] || EMPTY;

  const update = async (imdbId, change) => {
    const next = { favorite: entry(imdbId).favorite, status: entry(imdbId).status, ...change };
    try {
      const { data } = await api.put(`/api/v1/me/library/${imdbId}`, next);
      setLibrary((old) => ({ ...old, [imdbId]: data }));
      setError('');
    } catch (err) {
      setError(errorText(err, 'Could not save. Please try again.'));
    }
  };

  if (loading) return <div className="center"><Spinner animation="border" variant="warning" /></div>;

  return (
    <MoviesContext.Provider value={{ movies, entry, update, refreshMovies }}>
      {error && <Alert variant="danger" className="m-3">{error}</Alert>}
      {children}
    </MoviesContext.Provider>
  );
}

export const useMovies = () => useContext(MoviesContext);
