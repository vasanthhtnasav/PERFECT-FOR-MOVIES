import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { MoviesProvider } from './context/MoviesContext';
import Header from './components/Header';
import Home from './pages/Home';
import Browse from './pages/Browse';
import MovieDetails from './pages/MovieDetails';
import MyList from './pages/MyList';
import TopList from './pages/TopList';
import Login from './pages/Login';
import Register from './pages/Register';

function SignedIn() {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return (
    <MoviesProvider>
      <Header />
      <main><Outlet /></main>
    </MoviesProvider>
  );
}

export default function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<SignedIn />}>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Browse />} />
          <Route path="/movie/:imdbId" element={<MovieDetails />} />
          <Route path="/my-list" element={<MyList />} />
          <Route path="/top" element={<TopList />} />
          <Route path="*" element={<p className="center">This page could not be found.</p>} />
        </Route>
      </Routes>
    </div>
  );
}
