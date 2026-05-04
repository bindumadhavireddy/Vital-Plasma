import React from 'react';
import { FloatingElement } from '../components/AntiGravityLayout';
import { useNavigate } from 'react-router-dom';

const Architecture = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
        <h1 className="neon-text-blue">System Architecture & Flow</h1>
        <button className="neon-button" onClick={() => navigate('/')}>Back Home</button>
      </div>

      <div style={{ display: 'flex', gap: '4rem', marginTop: '4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <FloatingElement floatRange={15} duration={4}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-blue)' }}>
            <h3 className="neon-text-blue">Frontend</h3>
            <p>React.js</p>
            <p>Framer Motion</p>
            <p>Vite</p>
          </div>
        </FloatingElement>

        <FloatingElement floatRange={25} duration={6} delay={0.5}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-green)' }}>
            <h3 className="neon-text-green">Backend</h3>
            <p>Node.js</p>
            <p>Express.js</p>
            <p>Socket.io</p>
            <p>JWT Auth</p>
          </div>
        </FloatingElement>

        <FloatingElement floatRange={20} duration={5} delay={1}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-red)' }}>
            <h3 className="neon-text-blue" style={{color: 'var(--neon-red)'}}>Database</h3>
            <p>MongoDB (Memory Server)</p>
            <p>Mongoose ODM</p>
          </div>
        </FloatingElement>
      </div>

      <h2 className="neon-text-blue" style={{ marginTop: '5rem' }}>System Flow</h2>
      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['Register', 'Login', 'Profile', 'Search', 'Notify', 'Match', 'Confirm Donation'].map((step, index) => (
          <FloatingElement key={index} floatRange={10} duration={3} delay={index * 0.2}>
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '50px' }}>
              <span className="neon-text-green">{step}</span>
            </div>
          </FloatingElement>
        ))}
      </div>
    </div>
  );
};

export default Architecture;
