import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const AdminLogs = () => {
  const { user } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/logs', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Activity Logs</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel">
          {logs.length > 0 ? (
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              {logs.map(log => (
                <li key={log._id} style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                  <span style={{ color: 'var(--text-secondary)', marginRight: '1rem' }}>{new Date(log.timestamp).toLocaleString()}</span>
                  <strong>{log.actionType}</strong> - {log.details}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No recent activity logs.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogs;
