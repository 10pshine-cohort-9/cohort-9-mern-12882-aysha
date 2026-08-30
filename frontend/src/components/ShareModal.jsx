import { useState } from 'react';
import * as notesApi from '../api/notesApi';

const PRESETS = [
  { value: '1hr', label: '1 hour' },
  { value: '1day', label: '1 day' },
  { value: '1week', label: '1 week' },
  { value: '1month', label: '1 month' },
  { value: 'custom', label: 'Custom' }
];

export default function ShareModal({ noteId, onClose }) {
  const [permission, setPermission] = useState('view');
  const [preset, setPreset] = useState('1day');
  const [customDate, setCustomDate] = useState('');
  const [customTime, setCustomTime] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateLink = async () => {
    setLoading(true);
    try {
      const payload = { permission };

      if (preset === 'custom' && customDate && customTime) {
        const target = new Date(`${customDate}T${customTime}`);
        const minutes = Math.max(1, Math.round((target.getTime() - Date.now()) / 60000));
        payload.expiresInMinutes = minutes;
      } else {
        payload.preset = preset;
      }

      const res = await notesApi.createShareLink(noteId, payload);
      setShareUrl(res.data.data.shareUrl);
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '20px 24px',
          width: 360
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p style={{ fontWeight: 500, fontSize: 15, margin: '0 0 4px' }}>Share note</p>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '0 0 14px' }}>
          Anyone with this link can open it, no account needed.
        </p>

        {shareUrl ? (
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input type="text" readOnly value={shareUrl} style={{ flex: 1, fontSize: 13 }} />
            <button onClick={copyLink}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 0',
            borderTop: '1px solid var(--border)'
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Permission</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setPermission('view')}
              style={{
                fontSize: 12,
                background: permission === 'view' ? 'var(--accent-bg)' : 'transparent',
                color: permission === 'view' ? 'var(--accent)' : 'var(--text-secondary)'
              }}
            >
              Can view
            </button>
            <button
              onClick={() => setPermission('edit')}
              style={{
                fontSize: 12,
                background: permission === 'edit' ? 'var(--accent-bg)' : 'transparent',
                color: permission === 'edit' ? 'var(--accent)' : 'var(--text-secondary)'
              }}
            >
              Can edit
            </button>
          </div>
        </div>

        <div style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: preset === 'custom' ? 10 : 0
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Link expires in</span>
            <select value={preset} onChange={(e) => setPreset(e.target.value)}>
              {PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {preset === 'custom' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                style={{ flex: 1 }}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
          <button onClick={onClose}>Close</button>
          <button className="primary" onClick={generateLink} disabled={loading}>
            {loading ? 'Generating...' : 'Generate link'}
          </button>
        </div>
      </div>
    </div>
  );
}
