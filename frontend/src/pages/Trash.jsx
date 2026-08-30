import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as notesApi from '../api/notesApi';

export default function Trash() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchTrash = async () => {
    setLoading(true);
    const res = await notesApi.getTrash();
    setNotes(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (id) => {
    await notesApi.restoreNote(id);
    fetchTrash();
  };

  const handlePermanentDelete = async (id) => {
    await notesApi.permanentlyDeleteNote(id);
    fetchTrash();
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <p style={{ fontWeight: 500, fontSize: 16, margin: 0 }}>Trash</p>
        <button onClick={() => navigate('/dashboard')}>Back to notes</button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      ) : notes.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>Trash is empty.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notes.map((note) => (
            <div
              key={note.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '10px 14px',
                background: 'var(--surface)'
              }}
            >
              <span style={{ fontSize: 14 }}>{note.title}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => handleRestore(note.id)}>Restore</button>
                <button onClick={() => handlePermanentDelete(note.id)}>Delete forever</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
