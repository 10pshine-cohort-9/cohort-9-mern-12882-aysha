import { useEffect, useState } from 'react';

const STICKY_NOTES = [
  { top: '15%', left: '10%', size: 60, rotate: -12, color: '#ffe08a' },
  { top: '22%', left: '82%', size: 50, rotate: 10, color: '#a8d8ff' },
  { top: '68%', left: '8%', size: 55, rotate: 8, color: '#ffb3c1' },
  { top: '72%', left: '84%', size: 58, rotate: -8, color: '#b8e8c8' },
  { top: '8%', left: '48%', size: 38, rotate: 15, color: '#d9c2ff' },
  { top: '80%', left: '45%', size: 42, rotate: -14, color: '#ffd4a8' }
];

export default function SplashScreen({ onFinish }) {
  const [phase, setPhase] = useState('name'); // name -> reveal -> out

  useEffect(() => {
    const revealTimer = setTimeout(() => setPhase('reveal'), 1200);
    const outTimer = setTimeout(() => setPhase('out'), 2600);
    const finishTimer = setTimeout(() => onFinish(), 3200);
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(outTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#fdf6ec',
        overflow: 'hidden',
        zIndex: 100,
        opacity: phase === 'out' ? 0 : 1,
        transition: 'opacity 0.7s ease'
      }}
    >
      {/* soft gradient base, same family as the login background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(160deg, #fdf6ec 0%, #f3ecf9 50%, #ecf3fb 100%)',
          opacity: phase === 'name' ? 0 : 1,
          transition: 'opacity 1s ease 0.1s'
        }}
      />

      {/* scattered sticky notes revealed behind the name */}
      {STICKY_NOTES.map((note, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: note.top,
            left: note.left,
            width: note.size,
            height: note.size,
            background: note.color,
            borderRadius: 6,
            transform: `rotate(${note.rotate}deg) scale(${phase === 'name' ? 0.7 : 1})`,
            boxShadow: '0 6px 14px rgba(0,0,0,0.08)',
            opacity: phase === 'name' ? 0 : 0.85,
            transition: `opacity 0.8s ease ${0.15 + i * 0.05}s, transform 0.8s ease ${0.15 + i * 0.05}s`
          }}
        />
      ))}

      {/* --- name + tagline --- */}
      <div
        style={{
          position: 'relative',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 460,
            height: 460,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(139,168,201,0.3) 0%, rgba(139,168,201,0.1) 45%, transparent 75%)',
            opacity: phase === 'name' ? 0 : 1,
            transition: 'opacity 0.9s ease'
          }}
        />
        <p
          style={{
            position: 'relative',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontWeight: 800,
            fontSize: phase === 'name' ? 40 : 30,
            letterSpacing: 2,
            color: '#232a3b',
            margin: 0,
            transition: 'font-size 0.9s ease'
          }}
        >
          ANCHOR
        </p>
        <p
          style={{
            position: 'relative',
            fontFamily: 'Georgia, serif',
            fontSize: 15,
            color: '#5b5f6b',
            marginTop: 8,
            opacity: phase === 'name' ? 1 : 0,
            transition: 'opacity 0.6s ease'
          }}
        >
          Write. Organize. Create.
        </p>
      </div>
    </div>
  );
}
