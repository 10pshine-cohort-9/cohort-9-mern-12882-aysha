import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as notesApi from '../api/notesApi';
import RichTextEditor from '../components/RichTextEditor';
import ShareModal from '../components/ShareModal';
import { useAutoSave } from '../hooks/useAutoSave';

const COLORS = ['#378ADD', '#D85A30', '#1D9E75', '#7F77DD'];

export default function NoteEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [loading, setLoading] = useState(!isNew);
  const [showShare, setShowShare] = useState(false);

  const autoSaveStatus = useAutoSave(isNew ? null : id, content);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const res = await notesApi.getNoteById(id);
      const note = res.data.data;
      setTitle(note.title);
      setContent(note.content || '');
      setTags(note.tags || '');
      setColor(note.color || COLORS[0]);
      setLoading(false);
    })();
  }, [id, isNew]);

  const handleSave = async () => {
    if (isNew) {
      await notesApi.createNote({ title, content, tags, color });
    } else {
      await notesApi.updateNote(id, { title, content, tags, color });
    }
    navigate('/dashboard');
  };

  if (loading) return <p style={{ padding: 24, color: 'var(--text-secondary)' }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 640, margin: '32px auto', padding: '0 16px' }}>
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '20px 24px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16
          }}
        >
          <button onClick={() => navigate('/dashboard')}>← Back to notes</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {!isNew && (
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {autoSaveStatus === 'saving' && 'Saving...'}
                {autoSaveStatus === 'saved' && 'Saved'}
                {autoSaveStatus === 'error' && 'Save failed'}
              </span>
            )}
            {!isNew && <button onClick={() => setShowShare(true)}>Share</button>}
          </div>
        </div>

        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            fontSize: 18,
            fontWeight: 500,
            border: 'none',
            borderBottom: '1px solid var(--border)',
            borderRadius: 0,
            padding: '0 0 10px',
            marginBottom: 14
          }}
        />

        <RichTextEditor value={content} onChange={setContent} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Color</span>
          {COLORS.map((c) => (
            <div
              key={c}
              onClick={() => setColor(c)}
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: c,
                border: color === c ? '2px solid var(--text-primary)' : 'none',
                cursor: 'pointer'
              }}
            />
          ))}
          <input
            type="text"
            placeholder="tag (e.g. work)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            style={{ marginLeft: 'auto', width: 140 }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={() => navigate('/dashboard')}>Cancel</button>
          <button className="primary" onClick={handleSave}>
            Save note
          </button>
        </div>
      </div>

      {showShare && <ShareModal noteId={id} onClose={() => setShowShare(false)} />}
    </div>
  );
}
