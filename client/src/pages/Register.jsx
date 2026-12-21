import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import AuthForm from '../components/auth/AuthForm.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      authenticate(data);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page auth-page">
      <AuthForm title="Join the community" subtitle="Create your developer publishing account." submitLabel="Create account" loading={loading} onSubmit={submit}>
        <ErrorMessage message={error} />
        <label>Display name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" minLength="6" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </AuthForm>
    </main>
  );
}
