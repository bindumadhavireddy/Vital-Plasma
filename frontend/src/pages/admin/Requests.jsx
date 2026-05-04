import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const AdminRequests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/requests', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>System Requests</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--neon-blue)' }}>
                <th style={{ padding: '1rem' }}>Hospital</th>
                <th style={{ padding: '1rem' }}>Blood Group</th>
                <th style={{ padding: '1rem' }}>Urgency</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem' }}>{r.hospitalId?.name || 'Unknown'}</td>
                  <td style={{ padding: '1rem', color: 'var(--neon-red)', fontWeight: 'bold' }}>{r.bloodGroupRequired}</td>
                  <td style={{ padding: '1rem' }}>{r.urgencyLevel}</td>
                  <td style={{ padding: '1rem', color: 'var(--neon-green)' }}>{r.requestStatus}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {requests.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No requests found.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminRequests;
