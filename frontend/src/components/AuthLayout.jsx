const STICKY_NOTES = [
  { top: '8%', left: '6%', size: 70, rotate: -12, color: '#ffe08a' },
  { top: '18%', left: '85%', size: 55, rotate: 10, color: '#a8d8ff' },
  { top: '70%', left: '4%', size: 60, rotate: 8, color: '#ffb3c1' },
  { top: '78%', left: '88%', size: 65, rotate: -8, color: '#b8e8c8' },
  { top: '4%', left: '45%', size: 40, rotate: 15, color: '#d9c2ff' },
  { top: '85%', left: '48%', size: 45, rotate: -14, color: '#ffd4a8' },
  { top: '45%', left: '2%', size: 38, rotate: -18, color: '#a8e6d9' },
  { top: '40%', left: '93%', size: 42, rotate: 12, color: '#ffc9de' }
];

function StickyNote({ top, left, size, rotate, color }) {
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width: size,
        height: size,
        background: color,
        borderRadius: 6,
        transform: `rotate(${rotate}deg)`,
        boxShadow: '0 6px 14px rgba(0,0,0,0.08)',
        opacity: 0.85
      }}
    >
      <div style={{ padding: '10px 8px' }}>
        <div style={{ height: 2, width: '70%', background: 'rgba(0,0,0,0.15)', marginBottom: 5 }} />
        <div style={{ height: 2, width: '55%', background: 'rgba(0,0,0,0.12)', marginBottom: 5 }} />
        <div style={{ height: 2, width: '65%', background: 'rgba(0,0,0,0.12)' }} />
      </div>
    </div>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #fdf6ec 0%, #f3ecf9 50%, #ecf3fb 100%)'
      }}
    >
      {/* soft glow accents */}
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          left: '-10%',
          width: 380,
          height: 380,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,210,150,0.35) 0%, transparent 70%)'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(160,190,255,0.3) 0%, transparent 70%)'
        }}
      />

      {/* scattered sticky notes, notes-app themed */}
      {STICKY_NOTES.map((note, i) => (
        <StickyNote key={i} {...note} />
      ))}

      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
