import { useState } from 'react';
import api from '../api/axios.js';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ProfileSettings() {
  const { user, authenticate } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', avatarUrl: user?.avatarUrl || '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.put('/users/me', form);
      authenticate({ token: localStorage.getItem('hashnode_token'), user: data.user });
      setMessage('Profile updated');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update profile');
    }
  };

  return (
    <main className="page settings-page">
      <section className="settings-card">
        <span className="eyebrow">ACCOUNT</span><h1>Profile settings</h1><p>Update how you appear to readers.</p>
        <ErrorMessage message={error} />
        {message && <div className="success-message">{message}</div>}
        <form onSubmit={submit}>
          <label>Display name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Short bio<textarea maxLength="200" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
          <label>Avatar URL<input value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} /></label>
          <button className="primary-button">Save changes</button>
        </form>
      </section>
    </main>
  );
}
