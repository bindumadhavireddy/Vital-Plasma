import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';
import { io } from 'socket.io-client';

const DonorNotifications = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
    const socket = io('http://localhost:5000');
    socket.emit('join', user._id);
    socket.on('newNotification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
    });
    return () => socket.disconnect();
  }, []);

  const fetchNotifications = async () => {
    const res = await axios.get('http://localhost:5000/api/donor/notifications', {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setNotifications(res.data);
  };

  const respondToNotification = async (id, status) => {
    await axios.put(`http://localhost:5000/api/donor/notifications/${id}`, { status }, {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    fetchNotifications();
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Live Notifications</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px' }}>
        {notifications.map(n => (
          <div key={n._id} className="premium-card-wrapper">
            <div className="glass-panel" style={{ borderLeft: `4px solid ${n.type === 'Emergency' ? 'var(--neon-red)' : 'var(--neon-blue)'}`}}>
              <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>{n.message}</p>
              {n.responseStatus === 'Pending' ? (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="neon-button green" onClick={() => respondToNotification(n._id, 'Accepted')}>Accept</button>
                  <button className="neon-button" style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-secondary)' }} onClick={() => respondToNotification(n._id, 'Declined')}>Decline</button>
                </div>
              ) : (
                <p style={{ color: n.responseStatus === 'Accepted' ? 'var(--neon-green)' : 'var(--text-secondary)' }}>
                  Response: {n.responseStatus}
                </p>
              )}
            </div>
          </div>
        ))}
        {notifications.length === 0 && <p className="neon-text-blue">No new notifications.</p>}
      </div>
    </div>
  );
};

export default DonorNotifications;
