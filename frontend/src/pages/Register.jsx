import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { publicApi } from '../api';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await publicApi.post('/auth/register/', form);
      navigate('/login');
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Registration failed.'));
    }
  };

  return (
    <div className="auth-page">
      <div className="card">
        <div className="brand"><span className="logo">P</span> PayLink Kenya</div>
        <h2>Create your account</h2>
        <p className="muted">Start collecting M-PESA payments with a simple link.</p>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input placeholder="Username" value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Phone (0712345678)" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input type="password" placeholder="Password (8+ characters)" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button type="submit">Register</button>
        </form>
        <p className="auth-link">Have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}