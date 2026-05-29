TOimport React, { useState } from 'react';
import MainMenu from './components/MainMenu';
import { ThemeProvider } from './context/ThemeContext';
import PerformanceOverlay from './components/PerformanceOverlay.tsx';
import GameCanvas from './components/GameCanvas';
import { GameSettings, DEFAULT_SETTINGS } from './game/engine';

const App: React.FC = () => {
  const [inGame, setInGame] = useState(false);
  const [settings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem('undercraft_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  return (
    <ThemeProvider>
      <PerformanceOverlay />
      {inGame ? (
        <GameCanvas settings={settings} onQuit={() => setInGame(false)} />
      ) : (
        <MainMenu onPlay={() => setInGame(true)} />
      )}
    </ThemeProvider>
  );
};

export default App;
