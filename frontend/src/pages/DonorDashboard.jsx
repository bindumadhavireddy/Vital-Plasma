import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { FloatingElement } from '../components/AntiGravityLayout';
import { io } from 'socket.io-client';

const DonorDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user?.token) {
      fetchProfile();
      fetchNotifications();
      
      const newSocket = io('http://localhost:5000');
      newSocket.emit('join', user._id);
      newSocket.on('newNotification', (notif) => {
        setNotifications(prev => [notif, ...prev]);
        // Play pulse animation or sound here if needed
      });
      setSocket(newSocket);
    }
    return () => socket?.disconnect();
  }, [user]);

  const fetchProfile = async () => {
    const res = await axios.get('http://localhost:5000/api/donor/profile', {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setProfile(res.data);
  };

  const fetchNotifications = async () => {
    const res = await axios.get('http://localhost:5000/api/donor/notifications', {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setNotifications(res.data);
  };

  const toggleAvailability = async () => {
    const res = await axios.put('http://localhost:5000/api/donor/availability', {}, {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setProfile({ ...profile, availability: res.data.availability });
  };

  const respondToNotification = async (id, status) => {
    await axios.put(`http://localhost:5000/api/donor/notifications/${id}`, { status }, {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    fetchNotifications();
  };

  if (!profile) return <div className="neon-text-blue">Loading profile...</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', padding: '2rem' }}>
      <FloatingElement floatRange={10}>
        <div className="glass-panel">
          <h2 className="neon-text-blue">Donor Profile</h2>
          <p><strong>Name:</strong> {profile.userId?.name}</p>
          <p><strong>Blood Group:</strong> <span className="neon-text-red" style={{color: 'var(--neon-red)'}}>{profile.bloodGroup}</span></p>
          <p><strong>Location:</strong> {profile.location}</p>
          
          <div style={{ marginTop: '2rem' }}>
            <h3>Status: {profile.availability ? <span className="neon-text-green">Available</span> : 'Not Available'}</h3>
            <button className={`neon-button ${profile.availability ? '' : 'green'}`} onClick={toggleAvailability}>
              {profile.availability ? 'Mark Unavailable' : 'Mark Available'}
            </button>
          </div>
          
          <button className="neon-button" style={{ marginTop: '2rem', borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }} onClick={logout}>
            Logout
          </button>
        </div>
      </FloatingElement>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 className="neon-text-blue">Live Notifications</h2>
        {notifications.map(n => (
          <FloatingElement key={n._id} floatRange={5}>
            <div className="glass-panel" style={{ borderLeft: `4px solid ${n.type === 'Emergency' ? 'var(--neon-red)' : 'var(--neon-blue)'}`}}>
              <p>{n.message}</p>
              {n.responseStatus === 'Pending' ? (
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button className="neon-button green" onClick={() => respondToNotification(n._id, 'Accepted')}>Accept</button>
                  <button className="neon-button" style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-secondary)' }} onClick={() => respondToNotification(n._id, 'Declined')}>Decline</button>
                </div>
              ) : (
                <p style={{ color: 'var(--neon-green)', marginTop: '1rem' }}>Status: {n.responseStatus}</p>
              )}
            </div>
          </FloatingElement>
        ))}
        {notifications.length === 0 && <p>No notifications yet.</p>}
      </div>
    </div>
  );
};

export default DonorDashboard;
