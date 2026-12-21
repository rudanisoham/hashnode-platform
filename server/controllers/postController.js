import Post from '../models/Post.js';
import Tag from '../models/Tag.js';
import { createUniqueSlug, slugify } from '../utils/slug.js';

function createExcerpt(content) {
  return content
    .replace(/[#>*_`[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 250);
}

async function resolveTags(tags = []) {
  const names = Array.isArray(tags) ? tags : [tags];
  const normalized = [...new Set(names.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))];
  const resolved = [];

  for (const name of normalized) {
    const slug = slugify(name);
    if (!slug) continue;
    const tag = await Tag.findOneAndUpdate(
      { name },
      { $setOnInsert: { name, slug } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
    resolved.push(tag._id);
  }

  return resolved;
}

function populatePost(query) {
  return query.populate('author', 'name avatarUrl bio').populate('tags', 'name slug');
}

export async function listPosts(req, res) {
  const filter = { status: 'published' };
  if (req.query.search) {
    const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escaped, $options: 'i' };
  }

  if (req.query.tag) {
    const tag = await Tag.findOne({ slug: req.query.tag });
    if (!tag) return res.json({ posts: [] });
    filter.tags = tag._id;
  }

  const posts = await populatePost(
    Post.find(filter).sort({ createdAt: -1 }),
  ).lean();
  return res.json({ posts });
}

export async function getPost(req, res) {
  const post = await populatePost(Post.findOne({ slug: req.params.slug, status: 'published' })).lean();
  if (!post) return res.status(404).json({ message: 'Post not found' });
  return res.json({ post });
}

export async function createPost(req, res) {
  const { title, content, coverImage = '', status = 'draft', tags = [] } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }
  if (!['draft', 'published'].includes(status)) {
    return res.status(400).json({ message: 'Status must be draft or published' });
  }

  const slug = await createUniqueSlug(Post, title);
  const post = await Post.create({
    title,
    slug,
    content,
    excerpt: createExcerpt(content),
    coverImage,
    status,
    tags: await resolveTags(tags),
    author: req.user._id,
  });
  const result = await populatePost(Post.findById(post._id)).lean();
  return res.status(201).json({ post: result });
}

export async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.author.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only edit your own posts' });
  }

  const { title, content, coverImage, status, tags } = req.body;
  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (coverImage !== undefined) post.coverImage = coverImage;
  if (status !== undefined) {
    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Status must be draft or published' });
    }
    post.status = status;
  }
  if (tags !== undefined) post.tags = await resolveTags(tags);
  if (post.title) post.slug = await createUniqueSlug(Post, post.title, post._id);
  post.excerpt = createExcerpt(post.content);
  await post.save();

  const result = await populatePost(Post.findById(post._id)).lean();
  return res.json({ post: result });
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.author.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own posts' });
  }
  await post.deleteOne();
  return res.json({ message: 'Post deleted' });
}

export async function listMine(req, res) {
  const posts = await populatePost(
    Post.find({ author: req.user._id }).sort({ updatedAt: -1 }),
  ).lean();
  return res.json({ posts });
}
