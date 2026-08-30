import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup({ name, email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div style={{ maxWidth: 340, margin: '0 auto' }}>
        <div
          style={{
            background: '#fffaf2',
            border: '1px solid #e5d6bd',
            borderRadius: 14,
            padding: '30px 26px',
            boxShadow: '0 8px 30px rgba(120, 96, 55, 0.12)'
          }}
        >
          <p
            style={{
              fontFamily: 'Georgia, serif',
              fontWeight: 500,
              fontSize: 20,
              textAlign: 'center',
              color: '#3a2f22',
              margin: '0 0 4px'
            }}
          >
            Join Anchor
          </p>
          <p style={{ fontSize: 13, color: '#8a7a63', textAlign: 'center', margin: '0 0 22px' }}>
            Start writing and organizing your notes
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: '#8a7a63' }}>Name</label>
              <input
                type="text"
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  background: '#fffdf9',
                  border: '1px solid #e5d6bd',
                  color: '#3a2f22'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#8a7a63' }}>Email</label>
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  background: '#fffdf9',
                  border: '1px solid #e5d6bd',
                  color: '#3a2f22'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#8a7a63' }}>Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  background: '#fffdf9',
                  border: '1px solid #e5d6bd',
                  color: '#3a2f22'
                }}
              />
            </div>

            {error && <p style={{ fontSize: 12, color: '#a8492f', margin: 0 }}>{error}</p>}

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 6, background: '#3a2f22', color: '#f7f0e4', border: 'none' }}
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#8a7a63', marginTop: 16 }}>
            Already have an account? <Link to="/login" style={{ color: '#8a5a2f' }}>Log in</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
