import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const DashboardLayout = ({ children, links }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      {/* Sidebar */}
      <div className="glass-panel" style={{ 
        width: '250px', 
        borderRadius: '0', 
        borderRight: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1rem'
      }}>
        <h2 className="neon-text-blue" style={{ textAlign: 'center', marginBottom: '2rem' }}>VitalPlasma</h2>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {links.map((link, index) => {
            const isActive = location.pathname === link.path;
            return (
              <button 
                key={index}
                className="neon-button" 
                style={{ 
                  textAlign: 'left', 
                  border: 'none', 
                  backgroundColor: isActive ? 'rgba(0, 243, 255, 0.1)' : 'transparent',
                  color: isActive ? 'var(--neon-blue)' : 'var(--text-primary)'
                }}
                onClick={() => navigate(link.path)}
              >
                {link.label}
              </button>
            )
          })}
        </div>
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
          <p style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Logged in as: {user.name}</p>
          <button className="neon-button" style={{ width: '100%', borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }} onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;
