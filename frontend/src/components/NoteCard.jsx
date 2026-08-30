import { useNavigate } from 'react-router-dom';

// Strips HTML tags for the short preview line on the card
const stripHtml = (html) => {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
};

export default function NoteCard({ note, onDelete }) {
  const navigate = useNavigate();
  const previewText = stripHtml(note.content);

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderTop: `3px solid ${note.color || 'var(--accent)'}`,
        borderRadius: 12,
        padding: 12,
        cursor: 'pointer'
      }}
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <p style={{ fontWeight: 500, fontSize: 14, margin: '0 0 4px' }}>{note.title}</p>
      <p
        style={{
          fontSize: 12,
          color: 'var(--text-secondary)',
          margin: '0 0 10px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}
      >
        {previewText}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
          {new Date(note.updated_at).toLocaleDateString()}
        </span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {note.tags && (
            <span
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 8,
                background: 'var(--accent-bg)',
                color: 'var(--accent)'
              }}
            >
              {note.tags}
            </span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            style={{ fontSize: 11, padding: '3px 8px' }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
