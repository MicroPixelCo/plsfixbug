import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface HelpModalProps {
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  const { theme } = useTheme();

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        color: theme === 'dark' ? '#fff' : '#000',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: theme === 'dark' ? '#222' : '#fff',
          padding: 20,
          borderRadius: 8,
          maxWidth: '80%',
          maxHeight: '80%',
          overflowY: 'auto',
        }}
        onClick={e => e.stopPropagation()}
      >
        <h2>Help & Keyboard Shortcuts</h2>
        <ul>
          <li><strong>F1</strong>: Open this help dialog</li>
          <li><strong>Esc</strong>: Quit the game (reload page)</li>
          <li><strong>Ctrl+M</strong>: Toggle dark/light theme</li>
          <li><strong>Ctrl+S</strong>: Export settings</li>
          <li><strong>Ctrl+L</strong>: Import settings</li>
        </ul>
        <button onClick={onClose} style={{ marginTop: 10 }}>
          Close
        </button>
      </div>
    </div>
  );
};

export default HelpModal;