import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as notesApi from '../api/notesApi';

export default function SharedNoteView() {
  const { token } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await notesApi.getSharedNote(token);
        setNote(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'This link is invalid or has expired.');
      }
    })();
  }, [token]);

  if (error) {
    return (
      <div style={{ maxWidth: 420, margin: '80px auto', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div style={{ maxWidth: 420, margin: '80px auto', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: '48px auto', padding: '0 16px' }}>
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderTop: `3px solid ${note.color || 'var(--accent)'}`,
          borderRadius: 12,
          padding: '20px 24px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10
          }}
        >
          <span
            style={{
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 8,
              background: 'var(--accent-bg)',
              color: 'var(--accent)'
            }}
          >
            {note.permission === 'edit' ? 'Can edit' : 'Read-only'}
          </span>
        </div>
        <p style={{ fontWeight: 500, fontSize: 16, margin: '0 0 8px' }}>{note.title}</p>
        <div
          style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: note.content }}
        />
      </div>
    </div>
  );
}
