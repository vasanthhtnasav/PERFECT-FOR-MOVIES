import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorText } from '../api/client';

const FIELDS = [
  ['username', 'Username', 'text', 'username'],
  ['email', 'Email', 'email', 'email'],
  ['password', 'Password (6 or more characters)', 'password', 'new-password'],
  ['confirm', 'Confirm password', 'password', 'new-password'],
];

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { confirm, ...account } = form;
      await api.post('/api/auth/register', account);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(errorText(err, 'Registration failed'));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Form className="auth-box" onSubmit={submit}>
        <h2>Create Account</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        {FIELDS.map(([name, label, type, autoComplete]) => (
          <Form.Group className="mb-3" controlId={name} key={name}>
            <Form.Label>{label}</Form.Label>
            <Form.Control type={type} autoComplete={autoComplete} required value={form[name]}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </Form.Group>
        ))}
        <Button type="submit" variant="warning" className="w-100 mb-3" disabled={loading}>
          {loading ? 'Creating...' : 'Create Account'}
        </Button>
        <p className="text-center">Have an account? <Link to="/login" className="gold">Login</Link></p>
      </Form>
    </div>
  );
}
