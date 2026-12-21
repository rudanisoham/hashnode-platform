import Post from '../models/Post.js';
import User from '../models/User.js';

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  };
}

export async function getPublicProfile(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const posts = await Post.find({ author: user._id, status: 'published' })
    .sort({ createdAt: -1 })
    .populate('author', 'name avatarUrl bio')
    .populate('tags', 'name slug')
    .lean();

  return res.json({ user: publicUser(user), posts });
}

export async function updateProfile(req, res) {
  const { name, bio, avatarUrl } = req.body;
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}
