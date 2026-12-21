import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import AuthForm from '../components/auth/AuthForm.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      authenticate(data);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to log in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page auth-page">
      <AuthForm title="Welcome back" subtitle="Sign in to continue writing and reading." submitLabel="Log in" loading={loading} onSubmit={submit}>
        <ErrorMessage message={error} />
        <label>Email address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <p className="auth-switch">New to Hashnode? <Link to="/register">Create an account</Link></p>
      </AuthForm>
    </main>
  );
}
