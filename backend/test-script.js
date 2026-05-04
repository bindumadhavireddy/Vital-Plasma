const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('--- Starting API Integration Tests ---');
  let donorToken, hospitalToken, donorId, hospitalId;

  try {
    // 1. Register Donor
    console.log('1. Registering Donor...');
    const donorRes = await axios.post(`${API_URL}/auth/register`, {
      name: 'John Doe',
      email: `donor${Date.now()}@test.com`,
      password: 'password123',
      role: 'Donor',
      bloodGroup: 'O+',
      location: 'New York',
      age: 25,
      phone: '1234567890'
    });
    donorToken = donorRes.data.token;
    donorId = donorRes.data._id;
    console.log('✅ Donor registered successfully');

    // 2. Register Hospital
    console.log('\n2. Registering Hospital...');
    const hospitalRes = await axios.post(`${API_URL}/auth/register`, {
      name: 'City Hospital',
      email: `hospital${Date.now()}@test.com`,
      password: 'password123',
      role: 'Hospital'
    });
    hospitalToken = hospitalRes.data.token;
    hospitalId = hospitalRes.data._id;
    console.log('✅ Hospital registered successfully');

    // 3. Get Donor Profile
    console.log('\n3. Fetching Donor Profile...');
    const profileRes = await axios.get(`${API_URL}/donor/profile`, {
      headers: { Authorization: `Bearer ${donorToken}` }
    });
    console.log('✅ Donor Profile fetched:', profileRes.data.bloodGroup, profileRes.data.location);

    // 4. Hospital Search Donors
    console.log('\n4. Hospital Searching Donors...');
    const searchRes = await axios.get(`${API_URL}/hospital/search?bloodGroup=${encodeURIComponent('O+')}`, {
      headers: { Authorization: `Bearer ${hospitalToken}` }
    });
    console.log(`✅ Found ${searchRes.data.length} donors matching O+`);

    // 5. Hospital Request Plasma
    console.log('\n5. Hospital Requesting Plasma...');
    const requestRes = await axios.post(`${API_URL}/hospital/requests`, {
      bloodGroupRequired: 'O+',
      location: 'Emergency Ward',
      urgencyLevel: 'Emergency',
      targetDonorId: donorId
    }, {
      headers: { Authorization: `Bearer ${hospitalToken}` }
    });
    console.log('✅ Plasma requested successfully');

    // 6. Donor Get Notifications
    console.log('\n6. Donor Fetching Notifications...');
    const notifRes = await axios.get(`${API_URL}/donor/notifications`, {
      headers: { Authorization: `Bearer ${donorToken}` }
    });
    console.log(`✅ Found ${notifRes.data.length} notifications`);
    
    if (notifRes.data.length > 0) {
        console.log('Message:', notifRes.data[0].message);
    }

    console.log('\n--- All API Tests Passed ---');
  } catch (error) {
    console.error('\n❌ Test Failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

runTests();
