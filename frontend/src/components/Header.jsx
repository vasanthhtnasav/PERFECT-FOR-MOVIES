import { useState } from 'react';
import { Button, Container, Form, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilm, faSearch } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { username, logout } = useAuth();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    setOpen(false);
    navigate(query.trim() ? `/movies?q=${encodeURIComponent(query.trim())}` : '/movies');
  };

  return (
    <Navbar variant="dark" expand="lg" sticky="top" className="header-nav" expanded={open} onToggle={setOpen}>
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="brand">
          <FontAwesomeIcon icon={faFilm} /> PERFECT FOR MOVIES
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu" />
        <Navbar.Collapse id="menu">
          <Nav className="me-auto" onClick={() => setOpen(false)}>
            <NavLink className="nav-link" to="/" end>Home</NavLink>
            <NavLink className="nav-link" to="/movies">Movies</NavLink>
            <NavLink className="nav-link" to="/top">Top List</NavLink>
            <NavLink className="nav-link" to="/my-list">My List</NavLink>
          </Nav>
          <Form className="d-flex my-2 my-lg-0 me-lg-3" onSubmit={search} role="search">
            <Form.Control type="search" placeholder="Search movies..." aria-label="Search movies"
              value={query} onChange={(e) => setQuery(e.target.value)} className="me-2" />
            <Button type="submit" variant="outline-warning" aria-label="Search">
              <FontAwesomeIcon icon={faSearch} />
            </Button>
          </Form>
          <span className="text-secondary me-3">{username}</span>
          <Button variant="outline-danger" onClick={logout}>Logout</Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
