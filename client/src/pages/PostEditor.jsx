import { Eye, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import MarkdownEditor from '../components/editor/MarkdownEditor.jsx';
import MarkdownPreview from '../components/editor/MarkdownPreview.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import LoadingSpinner from '../components/feedback/LoadingSpinner.jsx';

const emptyPost = { title: '', content: '', coverImage: '', tags: '', status: 'draft' };

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyPost);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get('/posts/mine')
      .then(({ data }) => {
        const post = data.posts.find((item) => item._id === id);
        if (!post) throw new Error('Post not found');
        setForm({
          title: post.title,
          content: post.content,
          coverImage: post.coverImage || '',
          tags: post.tags.map((tag) => tag.name).join(', '),
          status: post.status,
        });
      })
      .catch((requestError) => setError(requestError.response?.data?.message || requestError.message))
      .finally(() => setLoading(false));
  }, [id]);

  const save = async (status) => {
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      status,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    };
    try {
      if (id) await api.put(`/posts/${id}`, payload);
      else await api.post('/posts', payload);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="page"><LoadingSpinner label="Loading editor..." /></main>;

  return (
    <main className="page editor-page">
      <header className="editor-heading">
        <div><span className="eyebrow">{id ? 'EDIT STORY' : 'NEW STORY'}</span><h1>{id ? 'Edit your post' : 'Write a new post'}</h1></div>
        <div className="editor-actions">
          <button className="secondary-button" disabled={saving} onClick={() => save('draft')}><Save size={17} /> Save draft</button>
          <button className="primary-button" disabled={saving} onClick={() => save('published')}>Publish</button>
        </div>
      </header>
      <ErrorMessage message={error} />
      <div className="editor-fields">
        <input className="title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Post title" />
        <input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="Cover image URL (optional)" />
        <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags (comma separated): javascript, mongodb" />
      </div>
      <div className="editor-grid">
        <section><div className="panel-label"><Save size={16} /> Markdown</div><MarkdownEditor value={form.content} onChange={(content) => setForm({ ...form, content })} /></section>
        <section><div className="panel-label"><Eye size={16} /> Preview</div><MarkdownPreview content={form.content} /></section>
      </div>
    </main>
  );
}
