import { Hash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';

export default function Tags() {
  const [tags, setTags] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tags')
      .then(({ data }) => setTags(data.tags))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load tags'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page">
      <section className="page-heading">
        <span className="eyebrow">EXPLORE</span>
        <h1>Browse topics</h1>
        <p>Find stories by the technologies and subjects you care about.</p>
      </section>
      <ErrorMessage message={error} />
      {loading ? <LoadingSpinner /> : (
        <div className="tag-grid">
          {tags.map((tag) => (
            <Link key={tag._id} to={`/tag/${tag.slug}`} className="tag-card">
              <Hash size={22} />
              <div><strong>{tag.name}</strong><span>{tag.postCount} post{tag.postCount === 1 ? '' : 's'}</span></div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
