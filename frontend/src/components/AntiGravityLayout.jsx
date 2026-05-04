import React from 'react';

const FloatingElement = ({ children }) => {
  return (
    <div className="premium-card-wrapper">
      {children}
    </div>
  );
};

const AntiGravityLayout = ({ children }) => {
  return (
    <div className="premium-container">
      <div style={{ position: 'relative', zIndex: 10, width: '100%', minHeight: '100vh', padding: '2rem', boxSizing: 'border-box' }}>
        {children}
      </div>
    </div>
  );
};

export { FloatingElement, AntiGravityLayout };
