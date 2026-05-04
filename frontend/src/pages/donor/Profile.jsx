import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const DonorProfile = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/donor/profile', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailability = async () => {
    const res = await axios.put('http://localhost:5000/api/donor/availability', {}, {
      headers: { Authorization: `Bearer ${user.token}` }
    });
    setProfile({ ...profile, availability: res.data.availability });
  };

  if (!profile) return <div className="neon-text-blue">Loading profile...</div>;

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Donor Profile</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel" style={{ maxWidth: '600px' }}>
          <p><strong>Name:</strong> {profile.userId?.name}</p>
          <p><strong>Email:</strong> {profile.userId?.email}</p>
          <p><strong>Blood Group:</strong> <span style={{color: 'var(--neon-red)'}}>{profile.bloodGroup}</span></p>
          <p><strong>Location:</strong> {profile.location}</p>
          <p><strong>Age:</strong> {profile.age}</p>
          <p><strong>Phone:</strong> {profile.phone}</p>
          
          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
            <h3 style={{ display: 'inline-block', marginRight: '1rem' }}>
              Status: {profile.availability ? <span className="neon-text-green">Available</span> : 'Not Available'}
            </h3>
            <button className={`neon-button ${profile.availability ? '' : 'green'}`} onClick={toggleAvailability}>
              {profile.availability ? 'Mark Unavailable' : 'Mark Available'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorProfile;
