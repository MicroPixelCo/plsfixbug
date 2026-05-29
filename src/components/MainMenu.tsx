import React from 'react';

interface MainMenuProps {
  onPlay: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onPlay }) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#1a1a2e',
      color: 'white',
      zIndex: 100
    }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '2rem' }}>Undercraft</h1>
      <button
        onClick={onPlay}
        style={{
          padding: '12px 32px',
          fontSize: '1.2rem',
          backgroundColor: '#4a90d9',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        Play
      </button>
    </div>
  );
};

export default MainMenu;