import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, Navigate, useLocation } from 'react-router-dom';
import api, { errorText } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { token, login } = useAuth();
  const registered = useLocation().state?.registered;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/api/auth/login', { username, password });
      login(username, data);
    } catch (err) {
      setError(errorText(err, 'Wrong username or password'));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Form className="auth-box" onSubmit={submit}>
        <h2>Login</h2>
        {registered && !error && <Alert variant="success">Account created. You can log in now.</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}
        <Form.Group className="mb-3" controlId="username">
          <Form.Label>Username</Form.Label>
          <Form.Control value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
        </Form.Group>
        <Form.Group className="mb-3" controlId="password">
          <Form.Label>Password</Form.Label>
          <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </Form.Group>
        <Button type="submit" variant="warning" className="w-100 mb-3" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </Button>
        <p className="text-center">No account? <Link to="/register" className="gold">Create one</Link></p>
      </Form>
    </div>
  );
}
