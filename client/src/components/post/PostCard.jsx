import { CalendarDays, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, readingTime } from '../../utils/format.js';
import TagPill from './TagPill.jsx';

export default function PostCard({ post }) {
  return (
    <article className="post-card">
      {post.coverImage && (
        <Link className="post-cover" to={`/post/${post.slug}`}>
          <img src={post.coverImage} alt="" />
        </Link>
      )}
      <div className="post-card-body">
        <div className="post-meta">
          <Link className="author-inline" to={`/profile/${post.author?._id}`}>
            {post.author?.avatarUrl ? <img src={post.author.avatarUrl} alt="" /> : <span>{post.author?.name?.[0]}</span>}
            <strong>{post.author?.name}</strong>
          </Link>
          <span><CalendarDays size={14} /> {formatDate(post.createdAt)}</span>
          <span><Clock3 size={14} /> {readingTime(post.content)} min read</span>
        </div>
        <Link to={`/post/${post.slug}`}>
          <h2>{post.title}</h2>
          <p>{post.excerpt || post.content.slice(0, 180)}</p>
        </Link>
        <div className="tag-row">
          {post.tags?.map((tag) => <TagPill key={tag._id || tag.slug} tag={tag} />)}
        </div>
      </div>
    </article>
  );
}
