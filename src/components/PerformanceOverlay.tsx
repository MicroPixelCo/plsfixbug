import React from 'react';

const PerformanceOverlay: React.FC = () => {
  return (
    <div style={{ 
      position: 'fixed',       top: 0, 
      left: 0, 
      width: '100%', 
      height: '100%', 
      backgroundColor: 'rgba(0, 0, 0, 0.5)', 
      color: 'white', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      zIndex: 1000 
    }}>
      Performance Monitoring
    </div>
  );
};

export default PerformanceOverlay;