import PostCard from './PostCard.jsx';

export default function PostList({ posts }) {
  if (!posts.length) {
    return (
      <div className="empty-state">
        <h3>No posts yet</h3>
        <p>Check back soon for fresh developer stories.</p>
      </div>
    );
  }
  return (
    <div className="post-list">
      {posts.map((post) => <PostCard key={post._id} post={post} />)}
    </div>
  );
}
