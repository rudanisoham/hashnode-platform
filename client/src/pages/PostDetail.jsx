import { CalendarDays, Clock3, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import MarkdownPreview from '../components/editor/MarkdownPreview.jsx';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import TagPill from '../components/post/TagPill.jsx';
import { formatDate, readingTime } from '../utils/format.js';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/posts/${slug}`)
      .then(({ data }) => setPost(data.post))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load post'));
  }, [slug]);

  if (error) return <main className="page"><ErrorMessage message={error} /></main>;
  if (!post) return <main className="page"><LoadingSpinner label="Loading article..." /></main>;

  return (
    <main className="page article-page">
      <article>
        <header className="article-header">
          <div className="tag-row">
            {post.tags?.map((tag) => <TagPill key={tag._id} tag={tag} />)}
          </div>
          <h1>{post.title}</h1>
          <div className="article-meta">
            <Link to={`/profile/${post.author._id}`}>
              {post.author.avatarUrl ? <img src={post.author.avatarUrl} alt="" /> : <UserRound size={20} />}
              <strong>{post.author.name}</strong>
            </Link>
            <span><CalendarDays size={16} /> {formatDate(post.createdAt)}</span>
            <span><Clock3 size={16} /> {readingTime(post.content)} min read</span>
          </div>
        </header>
        {post.coverImage && <img className="article-cover" src={post.coverImage} alt="" />}
        <MarkdownPreview content={post.content} />
      </article>
    </main>
  );
}
