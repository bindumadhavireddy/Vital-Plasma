import React from 'react';

const DonorHistory = () => {
  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Donation History</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel" style={{ maxWidth: '800px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>You have no past donations recorded yet. Once you accept a request and the hospital marks it as completed, it will appear here.</p>
        </div>
      </div>
    </div>
  );
};

export default DonorHistory;
