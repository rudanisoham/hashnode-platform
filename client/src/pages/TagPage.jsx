import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios.js';
import PostList from '../components/post/PostList.jsx';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';

export default function TagPage() {
  const { slug } = useParams();
  const [data, setData] = useState({ tag: null, posts: [] });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/tags/${slug}/posts`)
      .then(({ data: response }) => setData(response))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load tag'));
  }, [slug]);

  if (error) return <main className="page"><ErrorMessage message={error} /></main>;
  if (!data.tag) return <main className="page"><LoadingSpinner /></main>;

  return (
    <main className="page">
      <section className="page-heading">
        <span className="eyebrow">TOPIC</span>
        <h1>#{data.tag.name}</h1>
        <p>Published stories from the {data.tag.name} community.</p>
      </section>
      <PostList posts={data.posts} />
    </main>
  );
}
