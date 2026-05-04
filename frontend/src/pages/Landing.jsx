import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FloatingElement } from '../components/AntiGravityLayout';
import { Activity } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center' }}>
      <FloatingElement floatRange={25} duration={5}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <Activity size={64} color="var(--neon-red)" />
          <h1 style={{ fontSize: '4rem', margin: 0 }} className="neon-text-blue">VitalPlasma</h1>
        </div>
      </FloatingElement>

      <FloatingElement floatRange={10} delay={0.5}>
        <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: '3rem' }}>
          "Connecting Plasma Donors with Lives in Need"
        </p>
      </FloatingElement>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <FloatingElement floatRange={15} delay={1}>
          <button className="neon-button" onClick={() => navigate('/auth?role=Donor')}>Register as Donor</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.2}>
          <button className="neon-button green" onClick={() => navigate('/auth?role=Hospital')}>Hospital Login</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.4}>
          <button className="neon-button" style={{ borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }} onClick={() => navigate('/auth?role=Admin')}>Admin Login</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.6}>
          <button className="neon-button" style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-primary)' }} onClick={() => navigate('/architecture')}>View Architecture</button>
        </FloatingElement>
      </div>

      <FloatingElement floatRange={20} delay={2}>
        <div className="glass-panel" style={{ marginTop: '4rem', display: 'flex', gap: '3rem' }}>
          <div>
            <h3 className="neon-text-blue">Total Donors</h3>
            <h2>1,245</h2>
          </div>
          <div>
            <h3 className="neon-text-blue">Active Requests</h3>
            <h2>34</h2>
          </div>
          <div>
            <h3 className="neon-text-green">Successful Donations</h3>
            <h2>890</h2>
          </div>
        </div>
      </FloatingElement>
    </div>
  );
};

export default Landing;
