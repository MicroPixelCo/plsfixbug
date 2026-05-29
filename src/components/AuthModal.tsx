import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isDisposableEmail } from '../utils/firebase';

// ─── Modal backdrop ───────────────────────────────────────────────────────────
function ModalBackdrop({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'linear-gradient(180deg, #292929 0%, #1a1a1a 100%)',
          border: '3px solid #555',
          boxShadow: 'inset 1px 1px 0 #666, inset -1px -1px 0 #111, 0 8px 32px rgba(0,0,0,0.8)',
          width: 480,
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Title bar */}
        <div
          style={{
            background: 'linear-gradient(180deg, #3e3e3e 0%, #2e2e2e 100%)',
            padding: '10px 16px',
            borderBottom: '2px solid #555',
            boxShadow: 'inset 0 -1px 0 #222',
            fontFamily: '"Courier New", monospace',
            fontSize: 15,
            fontWeight: 'bold',
            color: '#fff',
            textShadow: '2px 2px 0 #000',
            letterSpacing: 2,
            textAlign: 'center',
          }}
        >
          ✦ AUTHENTICATION
        </div>
        <div
          style={{
            padding: '18px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            overflowY: 'auto',
            flex: 1,
          }}
        >
          <AuthForm />
        </div>
      </div>
    </div>
  );
}

// ─── Minecraft-style input ─────────────────────────────────────────────────────
interface MCInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  type?: string;
}

function MCInput({ value, onChange, placeholder, label, type = 'text' }: MCInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && (
        <label style={{ fontFamily: 'monospace', fontSize: 11, color: '#aaa', letterSpacing: 1 }}>
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          fontFamily: '"Courier New", monospace',
          fontSize: 14,
          color: '#fff',
          background: '#000',
          border: `2px solid ${focused ? '#88aaff' : '#555'}`,
          padding: '8px 10px',
          outline: 'none',
          boxShadow: focused
            ? 'inset 1px 1px 0 #333, 0 0 8px rgba(80,120,255,0.3)'
            : 'inset 1px 1px 0 #333',
          transition: 'border-color 0.1s, box-shadow 0.1s',
        }}
      />
    </div>
  );
}

// ─── Minecraft-style button ───────────────────────────────────────────────────
function MCButton({ children, onClick, variant = 'stone', width = 310, small = false, disabled = false }: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'stone' | 'green' | 'red' | 'blue' | 'gold';
  width?: number | string;
  small?: boolean;
  disabled?: boolean;
}) {
  const [hov, setHov] = useState(false);
  const [pressed, setPressed] = useState(false);
  const c = {
    stone: { base: '#6a6a6a', hover: '#8a8aaa', shadow: '#2a2a2a', hilight: '#a0a0a0' },
    green: { base: '#3e6e28', hover: '#52903a', shadow: '#1a3010', hilight: '#6aaa48' },
    red: { base: '#7a2a2a', hover: '#9a3e3e', shadow: '#3a1010', hilight: '#aa5a5a' },
    blue: { base: '#2a3a6e', hover: '#3e52a0', shadow: '#101828', hilight: '#5a72aa' },
    gold: { base: '#7a5a10', hover: '#a07820', shadow: '#3a2800', hilight: '#c8a040' },
  }[variant];
  const pad = small ? '8px 14px' : '13px 20px';
  const fs = small ? 13 : 16;

  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => !disabled && setHov(true)}
      onMouseLeave={() => { setHov(false); setPressed(false); }}
      onMouseDown={() => !disabled && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        width,
        padding: pad,
        fontSize: fs,
        fontWeight: 'bold',
        fontFamily: '"Courier New", Courier, monospace',
        letterSpacing: '1.5px',
        color: disabled ? '#666' : hov ? '#ffff80' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'center',
        textShadow: disabled ? 'none' : '2px 2px 0 rgba(0,0,0,0.7)',
        userSelect: 'none',
        outline: 'none',
        border: 'none',
        background: disabled
          ? '#444'
          : pressed
          ? c.base
          : hov
          ? c.hover
          : c.base,
        boxShadow: disabled ? 'none' : pressed
          ? `inset 3px 3px 0 rgba(0,0,0,0.5), inset -3px -3px 0 rgba(255,255,255,0.08)`
          : `inset -3px -3px 0 ${c.shadow},
             inset  3px  3px 0 ${c.hilight}44,
             inset  1px  1px 0 rgba(255,255,255,0.12),
             0 4px 0 rgba(0,0,0,0.55),
             0 5px 8px rgba(0,0,0,0.4)`,
        transform: pressed ? 'translateY(3px)' : hov ? 'translateY(-1px)' : 'none',
        transition: 'background 0.06s, transform 0.06s, color 0.06s',
        imageRendering: 'pixelated',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.06,
          backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'4\' height=\'4\'%3E%3Crect width=\'2\' height=\'2\' fill=\'%23fff\'/%3E%3Crect x=\'2\' y=\'2\' width=\'2\' height=\'2\' fill=\'%23fff\'/%3E%3C/svg%3E")',
          backgroundSize: '4px 4px',
          pointerEvents: 'none',
        }}
      />
      {children}
    </button>
  );
}

// ─── Auth form ───────────────────────────────────────────────────────────────
function AuthForm() {
  const { login, signup, logout, user, loading, error, verifyEmail } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      await signup(email, password);
    } else {
      await login(email, password);
    }
  };

  if (user) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ textAlign: 'center', color: '#4a8a4a' }}>
          ✓ Logged in as {user.email}
        </div>
        {user.emailVerified ? (
          <div style={{ textAlign: 'center', color: '#4a8a4a' }}>
            ✓ Email verified
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: '#ff6666' }}>
            ✗ Email not verified
            <button
              onClick={verifyEmail}
              style={{
                marginLeft: 8,
                padding: '4px 8px',
                background: '#3e6e28',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Resend Verification
            </button>
          </div>
        )}
        <MCButton onClick={logout} variant="red" width="100%">
          ✕ Logout
        </MCButton>
      </div>
    );
  }

  if (loading) {
    return <div style={{ textAlign: 'center', color: '#aaa' }}>Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && (
        <div style={{ color: '#ff6666', textAlign: 'center', padding: 8 }}>
          ✗ {error}
        </div>
      )}
      <MCInput
        label="Email"
        value={email}
        onChange={setEmail}
        placeholder="you@example.com"
      />
      <MCInput
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        placeholder="••••••••"
      />
      {mode === 'signup' && (
        <MCInput
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="••••••••"
        />
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <MCButton
          onClick={() => setMode('login')}
          variant={mode === 'login' ? 'green' : 'stone'}
          width="50%"
        >
          Login
        </MCButton>
        <MCButton
          onClick={() => setMode('signup')}
          variant={mode === 'signup' ? 'green' : 'stone'}
          width="50%"
        >
          Sign Up
        </MCButton>
      </div>
<MCButton 
        onClick={() => handleSubmit({ preventDefault: () => {} } as React.FormEvent)} 
        variant="blue" 
        width="100%"
      >
        {mode === 'login' ? 'Login' : 'Create Account'}
      </MCButton>
    </form>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────
export default function AuthModal({ onClose }: { onClose: () => void }) {
  return <ModalBackdrop onClose={onClose} />;
}