import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/posts/mine')
      .then(({ data }) => setPosts(data.posts))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/posts/${post._id}`);
      setPosts((current) => current.filter((item) => item._id !== post._id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete post');
    }
  };

  return (
    <main className="page">
      <section className="dashboard-heading">
        <div><span className="eyebrow">WRITING DASHBOARD</span><h1>Your stories</h1><p>Draft, publish, and manage everything you write.</p></div>
        <Link className="primary-button" to="/editor/new"><Plus size={18} /> New post</Link>
      </section>
      <ErrorMessage message={error} />
      {loading ? <LoadingSpinner /> : posts.length ? (
        <div className="dashboard-list">
          {posts.map((post) => (
            <article key={post._id} className="dashboard-row">
              <div>
                <span className={`status-badge ${post.status}`}>{post.status}</span>
                <h2>{post.title}</h2>
                <p>Updated {formatDate(post.updatedAt)}</p>
              </div>
              <div className="row-actions">
                <Link to={`/editor/${post._id}`} aria-label={`Edit ${post.title}`}><Edit3 size={18} /></Link>
                <button onClick={() => remove(post)} aria-label={`Delete ${post.title}`}><Trash2 size={18} /></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><h3>Your writing starts here</h3><p>Create a draft and turn it into a published story.</p><Link className="primary-button" to="/editor/new">Write your first post</Link></div>
      )}
    </main>
  );
}
