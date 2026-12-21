import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import PostList from '../components/post/PostList.jsx';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/posts', { params: search ? { search } : {} })
      .then(({ data }) => active && setPosts(data.posts))
      .catch((requestError) => active && setError(requestError.response?.data?.message || 'Unable to load posts'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search]);

  return (
    <main className="page feed-page">
      <section className="feed-hero">
        <div>
          <span className="eyebrow">DEVELOPER STORIES</span>
          <h1>Learn, build, and share with the community.</h1>
          <p>Discover practical tutorials, engineering insights, and ideas from developers around the world.</p>
        </div>
        <div className="search-box">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
          />
        </div>
      </section>
      <section className="content-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LATEST</span>
            <h2>Recent posts</h2>
          </div>
          <span>{posts.length} article{posts.length === 1 ? '' : 's'}</span>
        </div>
        <ErrorMessage message={error} />
        {loading ? <LoadingSpinner /> : <PostList posts={posts} />}
      </section>
    </main>
  );
}
