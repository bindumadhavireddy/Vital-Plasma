import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { FloatingElement } from '../components/AntiGravityLayout';

const AdminPanel = () => {
  const { user, logout } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (user?.token) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      const usersRes = await axios.get('http://localhost:5000/api/admin/users', { headers });
      const requestsRes = await axios.get('http://localhost:5000/api/admin/requests', { headers });
      setUsers(usersRes.data);
      setRequests(requestsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="neon-text-blue">System Administration</h1>
        <button className="neon-button" onClick={logout}>Logout</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <FloatingElement floatRange={8}>
          <div className="glass-panel">
            <h2 className="neon-text-green">All Users</h2>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {users.map(u => (
                <div key={u._id} style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                  <strong>{u.name}</strong> - {u.email} <span style={{float: 'right', color: 'var(--neon-blue)'}}>{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        </FloatingElement>

        <FloatingElement floatRange={8} delay={0.5}>
          <div className="glass-panel">
            <h2 className="neon-text-green">Plasma Requests</h2>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {requests.map(r => (
                <div key={r._id} style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                  <strong>{r.hospitalId?.name || 'Unknown'}</strong> requested {r.bloodGroupRequired} 
                  <br />
                  Status: <span style={{color: 'var(--neon-red)'}}>{r.requestStatus}</span>
                </div>
              ))}
            </div>
          </div>
        </FloatingElement>
      </div>
    </div>
  );
};

export default AdminPanel;
