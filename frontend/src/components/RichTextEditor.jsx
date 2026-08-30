import { useRef, useEffect } from 'react';

const COMMANDS = [
  { cmd: 'bold', label: 'B', style: { fontWeight: 600 } },
  { cmd: 'italic', label: 'I', style: { fontStyle: 'italic' } },
  { cmd: 'underline', label: 'U', style: { textDecoration: 'underline' } },
  { cmd: 'insertUnorderedList', label: '• List' },
  { cmd: 'insertOrderedList', label: '1. List' }
];

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
    // Only sync on mount / external value change, not every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    editorRef.current.focus();
    onChange(editorRef.current.innerHTML);
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          gap: 6,
          marginBottom: 10,
          paddingBottom: 10,
          borderBottom: '1px solid var(--border)'
        }}
      >
        {COMMANDS.map((c) => (
          <button key={c.cmd} type="button" onClick={() => runCommand(c.cmd)} style={c.style}>
            {c.label}
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        style={{
          minHeight: 240,
          fontSize: 14,
          lineHeight: 1.7,
          outline: 'none'
        }}
        data-placeholder="Start writing..."
      />
    </div>
  );
}
