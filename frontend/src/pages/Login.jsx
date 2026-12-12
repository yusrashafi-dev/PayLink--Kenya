import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { publicApi } from '../api';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await publicApi.post('/auth/login/', form);
      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Wrong username or password.');
      } else {
        setError('Server problem. Please try again.');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="card">
        <div className="brand"><span className="logo">P</span> PayLink Kenya</div>
        <h2>Welcome back</h2>
        <p className="muted">Log in to manage your M-PESA payment links.</p>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input placeholder="Username" value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          <input type="password" placeholder="Password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button type="submit">Login</button>
        </form>
        <p className="auth-link">No account? <Link to="/register">Create one</Link></p>
      </div>
    </div>
  );
}