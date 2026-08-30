export default function TagFilter({ tags, activeTag, onSelect }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button
        onClick={() => onSelect(null)}
        style={{
          background: !activeTag ? 'var(--accent-bg)' : 'transparent',
          color: !activeTag ? 'var(--accent)' : 'var(--text-secondary)',
          fontSize: 13
        }}
      >
        All
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          onClick={() => onSelect(tag)}
          style={{
            background: activeTag === tag ? 'var(--accent-bg)' : 'transparent',
            color: activeTag === tag ? 'var(--accent)' : 'var(--text-secondary)',
            fontSize: 13
          }}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
