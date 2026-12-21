import Post from '../models/Post.js';
import Tag from '../models/Tag.js';

export async function listTags(_req, res) {
  const tags = await Tag.find().sort({ name: 1 }).lean();
  const counts = await Post.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

  return res.json({
    tags: tags.map((tag) => ({
      ...tag,
      postCount: countMap.get(String(tag._id)) || 0,
    })),
  });
}

export async function postsByTag(req, res) {
  const tag = await Tag.findOne({ slug: req.params.slug });
  if (!tag) return res.status(404).json({ message: 'Tag not found' });

  const posts = await Post.find({ status: 'published', tags: tag._id })
    .sort({ createdAt: -1 })
    .populate('author', 'name avatarUrl bio')
    .populate('tags', 'name slug')
    .lean();

  return res.json({ tag, posts });
}
