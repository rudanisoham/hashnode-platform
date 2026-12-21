import { UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios.js';
import PostList from '../components/post/PostList.jsx';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';

export default function Profile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(({ data: response }) => setData(response))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load profile'));
  }, [id]);

  if (error) return <main className="page"><ErrorMessage message={error} /></main>;
  if (!data) return <main className="page"><LoadingSpinner /></main>;

  return (
    <main className="page">
      <section className="profile-header">
        {data.user.avatarUrl ? <img src={data.user.avatarUrl} alt="" /> : <div className="profile-avatar"><UserRound size={40} /></div>}
        <div><span className="eyebrow">AUTHOR</span><h1>{data.user.name}</h1><p>{data.user.bio || 'This author has not added a bio yet.'}</p></div>
      </section>
      <section className="content-section"><div className="section-heading"><h2>Published posts</h2></div><PostList posts={data.posts} /></section>
    </main>
  );
}
