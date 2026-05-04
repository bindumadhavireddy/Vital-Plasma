import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { FloatingElement } from '../components/AntiGravityLayout';

const HospitalDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useState({ bloodGroup: 'O+', location: '', availability: true });
  const [donors, setDonors] = useState([]);

  const searchDonors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/hospital/search', {
        params: searchParams,
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setDonors(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const requestPlasma = async (donorId) => {
    try {
      await axios.post('http://localhost:5000/api/hospital/requests', {
        bloodGroupRequired: searchParams.bloodGroup,
        location: searchParams.location || 'Hospital Location',
        urgencyLevel: 'Emergency',
        targetDonorId: donorId
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Request dispatched!');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="neon-text-blue">Hospital Dashboard - {user?.name}</h1>
        <button className="neon-button" onClick={logout}>Logout</button>
      </div>

      <FloatingElement floatRange={15}>
        <div className="glass-panel" style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <select value={searchParams.bloodGroup} onChange={e => setSearchParams({...searchParams, bloodGroup: e.target.value})} style={{ marginBottom: 0 }}>
            <option value="A+">A+</option><option value="A-">A-</option>
            <option value="B+">B+</option><option value="B-">B-</option>
            <option value="O+">O+</option><option value="O-">O-</option>
            <option value="AB+">AB+</option><option value="AB-">AB-</option>
          </select>
          <input type="text" placeholder="Location" value={searchParams.location} onChange={e => setSearchParams({...searchParams, location: e.target.value})} style={{ marginBottom: 0 }} />
          <button className="neon-button green" onClick={searchDonors}>Search Donors</button>
        </div>
      </FloatingElement>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginTop: '3rem' }}>
        {donors.map(donor => (
          <FloatingElement key={donor._id} floatRange={10}>
            <div className="glass-panel" style={{ width: '300px' }}>
              <h3 className="neon-text-blue">{donor.userId.name}</h3>
              <p>Blood Group: <strong style={{color: 'var(--neon-red)'}}>{donor.bloodGroup}</strong></p>
              <p>Location: {donor.location}</p>
              <p>Status: {donor.availability ? 'Available' : 'Unavailable'}</p>
              
              <button 
                className="neon-button" 
                style={{ marginTop: '1rem', width: '100%' }}
                onClick={() => requestPlasma(donor.userId._id)}
                disabled={!donor.availability}
              >
                Request Plasma
              </button>
            </div>
          </FloatingElement>
        ))}
      </div>
    </div>
  );
};

export default HospitalDashboard;
