import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const HospitalRequests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/hospital/requests', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Plasma Requests</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px' }}>
        {requests.map(r => (
          <div key={r._id} className="premium-card-wrapper">
            <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0' }}>Request for <span className="neon-text-red">{r.bloodGroupRequired}</span></h3>
                <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)' }}>Location: {r.location}</p>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Date: {new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: '20px', 
                  backgroundColor: 'rgba(0, 243, 255, 0.1)',
                  color: 'var(--neon-blue)',
                  fontWeight: 'bold'
                }}>
                  {r.requestStatus}
                </span>
              </div>
            </div>
          </div>
        ))}
        {requests.length === 0 && <p className="neon-text-blue">No requests made yet.</p>}
      </div>
    </div>
  );
};

export default HospitalRequests;
