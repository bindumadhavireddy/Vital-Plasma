import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const HospitalSearch = () => {
  const { user } = useContext(AuthContext);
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
      alert('Request dispatched successfully!');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Search Plasma Donors</h1>
      
      <div className="premium-card-wrapper" style={{ marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label>Blood Group</label>
            <select value={searchParams.bloodGroup} onChange={e => setSearchParams({...searchParams, bloodGroup: e.target.value})} style={{ marginBottom: 0, marginTop: '0.5rem' }}>
              <option value="A+">A+</option><option value="A-">A-</option>
              <option value="B+">B+</option><option value="B-">B-</option>
              <option value="O+">O+</option><option value="O-">O-</option>
              <option value="AB+">AB+</option><option value="AB-">AB-</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>Location</label>
            <input type="text" placeholder="e.g. New York" value={searchParams.location} onChange={e => setSearchParams({...searchParams, location: e.target.value})} style={{ marginBottom: 0, marginTop: '0.5rem' }} />
          </div>
          <button className="neon-button green" onClick={searchDonors} style={{ height: '45px' }}>Search Donors</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        {donors.map(donor => (
          <div key={donor._id} className="premium-card-wrapper">
            <div className="glass-panel" style={{ width: '300px' }}>
              <h3 className="neon-text-blue" style={{ marginTop: 0 }}>{donor.userId?.name}</h3>
              <p>Blood Group: <strong style={{color: 'var(--neon-red)'}}>{donor.bloodGroup}</strong></p>
              <p>Location: {donor.location}</p>
              <p>Status: {donor.availability ? <span className="neon-text-green">Available</span> : <span style={{color: 'var(--text-secondary)'}}>Unavailable</span>}</p>
              
              <button 
                className="neon-button" 
                style={{ marginTop: '1.5rem', width: '100%' }}
                onClick={() => requestPlasma(donor.userId._id)}
                disabled={!donor.availability}
              >
                Request Plasma
              </button>
            </div>
          </div>
        ))}
        {donors.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No donors found matching criteria.</p>}
      </div>
    </div>
  );
};

export default HospitalSearch;
