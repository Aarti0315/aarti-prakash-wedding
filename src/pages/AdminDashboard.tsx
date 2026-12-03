import React, { useState, useEffect } from 'react';
import {
  fetchGuestVisits,
  signInAdmin,
  type GuestVisit,
  SUPABASE_CONFIGURED,
} from '../lib/supabase';
import '../styles/AdminDashboard.css';

// ⚠️ Change this password before deploying to production


type Phase = 'login' | 'loading' | 'dashboard';

const AdminDashboard: React.FC = () => {
  const [phase, setPhase] = useState<Phase>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [guests, setGuests] = useState<GuestVisit[]>([]);

  // Check if an admin token is already saved
  useEffect(() => {
    const savedToken = localStorage.getItem('admin-token');

    if (savedToken) {

      setPhase('loading');
      loadData(savedToken);
    } else {
      localStorage.removeItem('admin-authenticated');
      setPhase('login');
    }
  }, []);

  const loadData = async (token: string) => {
    const data = await fetchGuestVisits(token);
    setGuests(data);
    setPhase('dashboard');
  };
  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your admin email and password.');
      return;
    }

    setPhase('loading');

    const result = await signInAdmin(email.trim(), password);

    if (!result.success || !result.token) {
      setError(result.error || 'Login failed. Please try again.');
      setPhase('login');
      return;
    }

    localStorage.setItem('admin-authenticated', 'true');
    localStorage.setItem('admin-token', result.token);


    await loadData(result.token);
  };

const handleLogout = () => {
  localStorage.removeItem('admin-authenticated');
  localStorage.removeItem('admin-token');
  setEmail('');
  setPassword('');
  setGuests([]);
  setPhase('login');
};

  const formatDate = (iso: string | undefined) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const todayCount = guests.filter(g => {
    if (!g.created_at) return false;
    const d = new Date(g.created_at);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }).length;

  /* ── LOGIN SCREEN ── */
  if (phase === 'login') {
    return (
      <div className="admin-wrapper">
        <div className="admin-login-card">
          <div className="admin-login-ornament">✦</div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-subtitle">Aarti &amp; Prakash — Guest Tracking</p>
          <div className="admin-divider" />

          <div className="admin-token-row">
            <label className="admin-label">Admin Email</label>
            <input
              type="email"
              className="admin-input"
              placeholder="Enter your Supabase admin email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>

          <label className="admin-label">Admin Password</label>
          <input
            type="password"
            className="admin-input"
            placeholder="Enter your admin password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            autoComplete="current-password"
          />
          <input
            type="password"
            className="admin-input"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            autoFocus
          />
          {error && <p className="admin-error">⚠ {error}</p>}
          <button className="admin-btn" onClick={handleLogin}>
            Enter Dashboard
          </button>

        </div>
      </div>
    );
  }

  /* ── LOADING SCREEN ── */
  if (phase === 'loading') {
    return (
      <div className="admin-wrapper">
        <div className="admin-loading">
          <div className="admin-spinner" />
          <p>Loading guest data…</p>
        </div>
      </div>
    );
  }

  /* ── DASHBOARD SCREEN ── */
  return (
    <div className="admin-wrapper admin-dashboard">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Guest Dashboard</h1>
          <p className="admin-subtitle">Aarti &amp; Prakash Wedding</p>
        </div>
        <button className="admin-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Supabase not configured notice */}
      {!SUPABASE_CONFIGURED && (
        <div className="admin-notice">
          <p className="admin-notice-title">📋 Supabase Not Configured — Demo Mode</p>
          <p>Guest names are being logged to the browser console only. To enable database tracking:</p>
          <ol>
            <li>Create a free project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">supabase.com</a></li>
            <li>Run the SQL from <code>.env.local.example</code> in your Supabase SQL Editor</li>
            <li>Copy your project URL and anon key into <code>.env.local</code></li>
            <li>Restart the dev server: <code>npm run dev</code></li>
          </ol>
        </div>
      )}

      {/* Stats */}
      <div className="admin-stats-row">
        <div className="admin-stat-card">
          <div className="admin-stat-number">{guests.length}</div>
          <div className="admin-stat-label">Total Invitations</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{todayCount}</div>
          <div className="admin-stat-label">Today</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{SUPABASE_CONFIGURED ? '✓' : '—'}</div>
          <div className="admin-stat-label">Database {SUPABASE_CONFIGURED ? 'Connected' : 'Not Set Up'}</div>
        </div>
      </div>

      {/* Guest table */}
      <div className="admin-table-wrap">
        <h2 className="admin-section-title">Guest Invitations</h2>
        {guests.length === 0 ? (
          <div className="admin-empty">
            {SUPABASE_CONFIGURED
              ? 'No guest invitations yet. Share your website link to get started!'
              : 'Configure Supabase to see guest data here. Guest names are logged to browser console in demo mode.'}
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Guest Name</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g, i) => (
                <tr key={g.id || i}>
                  <td>{i + 1}</td>
                  <td className="admin-guest-name">{g.guest_name}</td>
                  <td>{formatDate(g.created_at)}</td>
                  <td>
                    <span className="admin-badge">
                      {g.invitation_generated ? '✓ Invitation Generated' : '— Visited'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="admin-footer">
        <p>Data is protected by Supabase Row Level Security. Only authenticated users can read records.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
