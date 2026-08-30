import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as notesApi from '../api/notesApi';
import { useAuth } from '../hooks/useAuth';
import { useNotesSocket } from '../hooks/useNotesSocket';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import TagFilter from '../components/TagFilter';
import ThemeToggle from '../components/ThemeToggle';

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState(null);
  const [loading, setLoading] = useState(true);
  const [importMessage, setImportMessage] = useState('');
  const fileInputRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (activeTag) params.tag = activeTag;
      const res = await notesApi.getNotes(params);
      setNotes(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [search, activeTag]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Live updates — if a note changes on another tab/device, refetch here too
  useNotesSocket(fetchNotes);

  const allTags = useMemo(() => {
    const set = new Set(notes.filter((n) => n.tags).map((n) => n.tags));
    return Array.from(set);
  }, [notes]);

  const handleDelete = async (id) => {
    await notesApi.deleteNote(id);
    fetchNotes();
  };

  const handleExport = async () => {
    const res = await notesApi.exportNotes();
    const blob = new Blob([JSON.stringify(res.data.data, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anchor-notes-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await notesApi.importNotes(parsed);
      setImportMessage(res.data.message);
      fetchNotes();
    } catch (err) {
      setImportMessage('Import failed — make sure the file is a valid exported JSON.');
    } finally {
      e.target.value = ''; // allow re-selecting the same file next time
      setTimeout(() => setImportMessage(''), 4000);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', minHeight: '100vh' }}>
      <aside
        style={{
          borderRight: '1px solid var(--border)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4
        }}
      >
        <p style={{ fontWeight: 500, fontSize: 15, padding: '0 6px 12px' }}>Anchor</p>
        <div
          style={{
            padding: 8,
            borderRadius: 8,
            background: 'var(--accent-bg)',
            color: 'var(--accent)',
            fontSize: 13
          }}
        >
          All notes
        </div>
        <div
          style={{ padding: 8, borderRadius: 8, fontSize: 13, cursor: 'pointer' }}
          onClick={() => navigate('/trash')}
        >
          Trash
        </div>

        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button onClick={handleExport} style={{ fontSize: 12 }}>
            Export notes
          </button>
          <button onClick={handleImportClick} style={{ fontSize: 12 }}>
            Import notes
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            style={{ display: 'none' }}
          />
          {importMessage && (
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: 0 }}>
              {importMessage}
            </p>
          )}
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <ThemeToggle />
          <div style={{ fontSize: 13, padding: 8, color: 'var(--text-secondary)' }}>
            {user?.name}
          </div>
          <button onClick={logout}>Log out</button>
        </div>
      </aside>

      <main style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <SearchBar onSearch={setSearch} />
          </div>
          <button className="primary" onClick={() => navigate('/notes/new')}>
            New note
          </button>
        </div>

        {allTags.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <TagFilter tags={allTags} activeTag={activeTag} onSelect={setActiveTag} />
          </div>
        )}

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading notes...</p>
        ) : notes.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>
            No notes yet. Create your first one to get started.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 12
            }}
          >
            {notes.map((note) => (
              <NoteCard key={note.id} note={note} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
