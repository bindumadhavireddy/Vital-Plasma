# Codebase Directory Structure

```
+-- backend
�   +-- config
�   �   +-- db.js
�   +-- controllers
�   �   +-- adminController.js
�   �   +-- authController.js
�   �   +-- chatController.js
�   �   +-- donorController.js
�   �   +-- hospitalController.js
�   �   +-- notificationController.js
�   +-- middleware
�   �   +-- auth.js
�   +-- models
�   �   +-- AdminLog.js
�   �   +-- DonorProfile.js
�   �   +-- HospitalRequest.js
�   �   +-- Notification.js
�   �   +-- User.js
�   +-- package.json
�   +-- routes
�   �   +-- adminRoutes.js
�   �   +-- authRoutes.js
�   �   +-- chatRoutes.js
�   �   +-- donorRoutes.js
�   �   +-- hospitalRoutes.js
�   +-- server.js
�   +-- src
�   �   +-- server.js
�   +-- test-script.js
+-- frontend
�   +-- eslint.config.js
�   +-- index.html
�   +-- package.json
�   +-- README.md
�   +-- src
�   �   +-- App.css
�   �   +-- App.jsx
�   �   +-- components
�   �   �   +-- AiChatbox.jsx
�   �   �   +-- AntiGravityLayout.jsx
�   �   �   +-- DashboardLayout.jsx
�   �   +-- contexts
�   �   �   +-- AuthContext.jsx
�   �   +-- index.css
�   �   +-- main.jsx
�   �   +-- pages
�   �       +-- admin
�   �       �   +-- AdminLayout.jsx
�   �       �   +-- Logs.jsx
�   �       �   +-- Requests.jsx
�   �       �   +-- Users.jsx
�   �       +-- AdminPanel.jsx
�   �       +-- Architecture.jsx
�   �       +-- Auth.jsx
�   �       +-- donor
�   �       �   +-- DonorLayout.jsx
�   �       �   +-- History.jsx
�   �       �   +-- Notifications.jsx
�   �       �   +-- Profile.jsx
�   �       +-- DonorDashboard.jsx
�   �       +-- hospital
�   �       �   +-- HospitalLayout.jsx
�   �       �   +-- Requests.jsx
�   �       �   +-- Search.jsx
�   �       +-- HospitalDashboard.jsx
�   �       +-- Landing.jsx
�   +-- vite.config.js
+-- package.json
```

# File Contents

### File: C:/Users/prana/full stack/backend/config/db.js

```js
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vitalplasma';
    
    if (process.env.USE_MEMORY_DB === 'true') {
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log('Using in-memory MongoDB fallback...');
    }
    
    await mongoose.connect(mongoUri);

    console.log(`MongoDB connected at ${mongoUri}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

const closeDB = async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
};

module.exports = { connectDB, closeDB };

```

### File: C:/Users/prana/full stack/backend/controllers/adminController.js

```js
const User = require('../models/User');
const HospitalRequest = require('../models/HospitalRequest');
const AdminLog = require('../models/AdminLog');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const requests = await HospitalRequest.find().populate('hospitalId', 'name');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLogs = async (req, res) => {
  try {
    const logs = await AdminLog.find().sort('-timestamp').limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logAction = async (actionType, performedBy, targetId, details) => {
  await AdminLog.create({ actionType, performedBy, targetId, details });
};

module.exports = { getAllUsers, getAllRequests, getLogs, logAction };

```

### File: C:/Users/prana/full stack/backend/controllers/authController.js

```js
const User = require('../models/User');
const DonorProfile = require('../models/DonorProfile');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

const register = async (req, res) => {
  try {
    const { name, email, password, role, ...profileData } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'Donor'
    });

    if (user.role === 'Donor') {
      await DonorProfile.create({
        userId: user._id,
        bloodGroup: profileData.bloodGroup || 'O+',
        location: profileData.location || 'Unknown',
        age: profileData.age || 18,
        phone: profileData.phone || '0000000000',
        availability: true,
        medicalEligibility: true
      });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getMe };

```

### File: C:/Users/prana/full stack/backend/controllers/chatController.js

```js
const axios = require('axios');

const handleChat = async (req, res) => {
  try {
    const { messages } = req.body;
    
    // Format messages for OpenRouter (OpenAI-compatible format)
    const formattedMessages = [
      { 
        role: 'system', 
        content: 'You are the VitalPlasma AI Assistant, a premium AI built into a MERN stack plasma donation platform. You help users navigate the platform and answer questions. Keep your answers concise, helpful, and formatted beautifully. Facts: Donors must be 18+ and weigh 110+ lbs. Hospitals search for donors and send requests. Donors receive live notifications. Only Admin can manage users.' 
      },
      ...messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }))
    ];

    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-2.5-flash',
      messages: formattedMessages,
      max_tokens: 1000
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:5173', // Optional, for OpenRouter rankings
        'X-Title': 'VitalPlasma', // Optional, for OpenRouter rankings
        'Content-Type': 'application/json'
      }
    });

    const replyText = response.data.choices[0].message.content;
    res.json({ text: replyText });
  } catch (error) {
    console.error('Chat API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate AI response.' });
  }
};

module.exports = { handleChat };

```

### File: C:/Users/prana/full stack/backend/controllers/donorController.js

```js
const DonorProfile = require('../models/DonorProfile');

const getProfile = async (req, res) => {
  try {
    const profile = await DonorProfile.findOne({ userId: req.user.id }).populate('userId', 'name email');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const profile = await DonorProfile.findOneAndUpdate(
      { userId: req.user.id },
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleAvailability = async (req, res) => {
  try {
    const profile = await DonorProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    profile.availability = !profile.availability;
    await profile.save();
    res.json({ availability: profile.availability });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProfile, updateProfile, toggleAvailability };

```

### File: C:/Users/prana/full stack/backend/controllers/hospitalController.js

```js
const HospitalRequest = require('../models/HospitalRequest');
const DonorProfile = require('../models/DonorProfile');
const Notification = require('../models/Notification');

const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, location, availability } = req.query;
    
    let query = {};
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (location) query.location = new RegExp(location, 'i');
    if (availability !== undefined) query.availability = availability === 'true';

    const donors = await DonorProfile.find(query).populate('userId', 'name email');
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRequest = async (req, res) => {
  try {
    const { bloodGroupRequired, location, urgencyLevel, targetDonorId } = req.body;
    
    const request = await HospitalRequest.create({
      hospitalId: req.user.id,
      bloodGroupRequired,
      location,
      urgencyLevel
    });

    if (targetDonorId) {
      // Create notification for specific donor
      const notification = await Notification.create({
        donorId: targetDonorId,
        requestId: request._id,
        message: `Urgent! ${bloodGroupRequired} plasma needed at ${location}.`,
        type: urgencyLevel === 'Emergency' ? 'Emergency' : 'Update'
      });

      // Emit socket event if we were doing it directly here, but usually better in routes/server
      req.app.get('io').to(`user_${targetDonorId}`).emit('newNotification', notification);
    }

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await HospitalRequest.find({ hospitalId: req.user.id });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { searchDonors, createRequest, getMyRequests };

```

### File: C:/Users/prana/full stack/backend/controllers/notificationController.js

```js
const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ donorId: req.user.id }).sort('-createdAt');
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateNotificationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, donorId: req.user.id },
      { responseStatus: status, read: true },
      { new: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getNotifications, updateNotificationStatus };

```

### File: C:/Users/prana/full stack/backend/middleware/auth.js

```js
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Role ${req.user.role} is not authorized to access this route` });
    }
    next();
  };
};

module.exports = { protect, authorize };

```

### File: C:/Users/prana/full stack/backend/models/AdminLog.js

```js
const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  actionType: { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId }, // User or Request ID
  details: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AdminLog', adminLogSchema);

```

### File: C:/Users/prana/full stack/backend/models/DonorProfile.js

```js
const mongoose = require('mongoose');

const donorProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bloodGroup: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  location: { type: String, required: true },
  availability: { type: Boolean, default: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  medicalEligibility: { type: Boolean, default: true },
  lastDonationDate: { type: Date },
  donationHistory: [{
    date: { type: Date, default: Date.now },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['Completed', 'Pending', 'Cancelled'], default: 'Completed' }
  }],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DonorProfile', donorProfileSchema);

```

### File: C:/Users/prana/full stack/backend/models/HospitalRequest.js

```js
const mongoose = require('mongoose');

const hospitalRequestSchema = new mongoose.Schema({
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bloodGroupRequired: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  location: { type: String, required: true },
  urgencyLevel: { type: String, enum: ['Normal', 'Urgent', 'Emergency'], default: 'Normal' },
  requestStatus: { type: String, enum: ['Open', 'Matched', 'Fulfilled', 'Cancelled'], default: 'Open' },
  matchedDonorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HospitalRequest', hospitalRequestSchema);

```

### File: C:/Users/prana/full stack/backend/models/Notification.js

```js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'HospitalRequest' },
  message: { type: String, required: true },
  type: { type: String, enum: ['Emergency', 'Update', 'Info'], default: 'Info' },
  responseStatus: { type: String, enum: ['Pending', 'Accepted', 'Declined', 'Callback'], default: 'Pending' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);

```

### File: C:/Users/prana/full stack/backend/models/User.js

```js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    required: true, 
    enum: ['Donor', 'Hospital', 'Admin'],
    default: 'Donor'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);

```

### File: C:/Users/prana/full stack/backend/package.json

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "dev": "nodemon server.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "axios": "^1.15.2",
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "jsonwebtoken": "^9.0.3",
    "mongodb-memory-server": "^11.0.1",
    "mongoose": "^9.6.0",
    "socket.io": "^4.8.3"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}

```

### File: C:/Users/prana/full stack/backend/routes/adminRoutes.js

```js
const express = require('express');
const router = express.Router();
const { getAllUsers, getAllRequests, getLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Admin'));

router.get('/users', getAllUsers);
router.get('/requests', getAllRequests);
router.get('/logs', getLogs);

module.exports = router;

```

### File: C:/Users/prana/full stack/backend/routes/authRoutes.js

```js
const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;

```

### File: C:/Users/prana/full stack/backend/routes/chatRoutes.js

```js
const express = require('express');
const router = express.Router();
const { handleChat } = require('../controllers/chatController');

// POST /api/chat
router.post('/', handleChat);

module.exports = router;

```

### File: C:/Users/prana/full stack/backend/routes/donorRoutes.js

```js
const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, toggleAvailability } = require('../controllers/donorController');
const { getNotifications, updateNotificationStatus } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Donor'));

router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

router.put('/availability', toggleAvailability);

router.route('/notifications')
  .get(getNotifications);
  
router.put('/notifications/:id', updateNotificationStatus);

module.exports = router;

```

### File: C:/Users/prana/full stack/backend/routes/hospitalRoutes.js

```js
const express = require('express');
const router = express.Router();
const { searchDonors, createRequest, getMyRequests } = require('../controllers/hospitalController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Hospital', 'Admin')); // Admins can also do hospital things if needed

router.get('/search', searchDonors);
router.route('/requests')
  .get(getMyRequests)
  .post(createRequest);

module.exports = router;

```

### File: C:/Users/prana/full stack/backend/server.js

```js
require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { connectDB } = require('./config/db');

const app = express();
const server = http.createServer(app);

// Setup Socket.io for Real-time Notifications
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT']
  }
});

// Make io accessible in controllers
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/donor', require('./routes/donorRoutes'));
app.use('/api/hospital', require('./routes/hospitalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Socket.io Connection Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

// Initialize Server
const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

```

### File: C:/Users/prana/full stack/backend/src/server.js

```js

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("VitalPlasma Backend Running 🚀");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### File: C:/Users/prana/full stack/backend/test-script.js

```js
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

```

### File: C:/Users/prana/full stack/frontend/eslint.config.js

```js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])

```

### File: C:/Users/prana/full stack/frontend/index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>frontend</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```

### File: C:/Users/prana/full stack/frontend/package.json

```json
{
  "name": "frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.15.2",
    "framer-motion": "^12.38.0",
    "lucide-react": "^1.14.0",
    "react": "^19.2.5",
    "react-dom": "^19.2.5",
    "react-router-dom": "^7.14.2",
    "socket.io-client": "^4.8.3"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "eslint": "^10.2.1",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.5.0",
    "vite": "^8.0.10"
  }
}

```

### File: C:/Users/prana/full stack/frontend/README.md

```md
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

```

### File: C:/Users/prana/full stack/frontend/src/App.css

```css
.counter {
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 5px;
  color: var(--accent);
  background: var(--accent-bg);
  border: 2px solid transparent;
  transition: border-color 0.3s;
  margin-bottom: 24px;

  &:hover {
    border-color: var(--accent-border);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
}

.hero {
  position: relative;

  .base,
  .framework,
  .vite {
    inset-inline: 0;
    margin: 0 auto;
  }

  .base {
    width: 170px;
    position: relative;
    z-index: 0;
  }

  .framework,
  .vite {
    position: absolute;
  }

  .framework {
    z-index: 1;
    top: 34px;
    height: 28px;
    transform: perspective(2000px) rotateZ(300deg) rotateX(44deg) rotateY(39deg)
      scale(1.4);
  }

  .vite {
    z-index: 0;
    top: 107px;
    height: 26px;
    width: auto;
    transform: perspective(2000px) rotateZ(300deg) rotateX(40deg) rotateY(39deg)
      scale(0.8);
  }
}

#center {
  display: flex;
  flex-direction: column;
  gap: 25px;
  place-content: center;
  place-items: center;
  flex-grow: 1;

  @media (max-width: 1024px) {
    padding: 32px 20px 24px;
    gap: 18px;
  }
}

#next-steps {
  display: flex;
  border-top: 1px solid var(--border);
  text-align: left;

  & > div {
    flex: 1 1 0;
    padding: 32px;
    @media (max-width: 1024px) {
      padding: 24px 20px;
    }
  }

  .icon {
    margin-bottom: 16px;
    width: 22px;
    height: 22px;
  }

  @media (max-width: 1024px) {
    flex-direction: column;
    text-align: center;
  }
}

#docs {
  border-right: 1px solid var(--border);

  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

#next-steps ul {
  list-style: none;
  padding: 0;
  display: flex;
  gap: 8px;
  margin: 32px 0 0;

  .logo {
    height: 18px;
  }

  a {
    color: var(--text-h);
    font-size: 16px;
    border-radius: 6px;
    background: var(--social-bg);
    display: flex;
    padding: 6px 12px;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: box-shadow 0.3s;

    &:hover {
      box-shadow: var(--shadow);
    }
    .button-icon {
      height: 18px;
      width: 18px;
    }
  }

  @media (max-width: 1024px) {
    margin-top: 20px;
    flex-wrap: wrap;
    justify-content: center;

    li {
      flex: 1 1 calc(50% - 8px);
    }

    a {
      width: 100%;
      justify-content: center;
      box-sizing: border-box;
    }
  }
}

#spacer {
  height: 88px;
  border-top: 1px solid var(--border);
  @media (max-width: 1024px) {
    height: 48px;
  }
}

.ticks {
  position: relative;
  width: 100%;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: -4.5px;
    border: 5px solid transparent;
  }

  &::before {
    left: 0;
    border-left-color: var(--border);
  }
  &::after {
    right: 0;
    border-right-color: var(--border);
  }
}

```

### File: C:/Users/prana/full stack/frontend/src/App.jsx

```jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AntiGravityLayout } from './components/AntiGravityLayout';
import AiChatbox from './components/AiChatbox';

// Pages
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import DonorLayout from './pages/donor/DonorLayout';
import DonorProfile from './pages/donor/Profile';
import DonorNotifications from './pages/donor/Notifications';
import DonorHistory from './pages/donor/History';

import HospitalLayout from './pages/hospital/HospitalLayout';
import HospitalSearch from './pages/hospital/Search';
import HospitalRequests from './pages/hospital/Requests';

import AdminLayout from './pages/admin/AdminLayout';
import AdminUsers from './pages/admin/Users';
import AdminRequests from './pages/admin/Requests';
import AdminLogs from './pages/admin/Logs';

import Architecture from './pages/Architecture';
import { AuthContext } from './contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = React.useContext(AuthContext);
  
  if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading...</div>;
  if (!user) return <Navigate to="/auth" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  
  return children;
};

function App() {
  return (
    <Router>
      <AntiGravityLayout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          
          <Route path="/donor" element={
            <ProtectedRoute allowedRoles={['Donor']}><DonorLayout /></ProtectedRoute>
          }>
            <Route index element={<DonorProfile />} />
            <Route path="notifications" element={<DonorNotifications />} />
            <Route path="history" element={<DonorHistory />} />
          </Route>

          <Route path="/hospital" element={
            <ProtectedRoute allowedRoles={['Hospital', 'Admin']}><HospitalLayout /></ProtectedRoute>
          }>
            <Route index element={<HospitalSearch />} />
            <Route path="requests" element={<HospitalRequests />} />
          </Route>

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['Admin']}><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<AdminUsers />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="logs" element={<AdminLogs />} />
          </Route>

          <Route path="/architecture" element={<Architecture />} />
        </Routes>
        <AiChatbox />
      </AntiGravityLayout>
    </Router>
  );
}

export default App;

```

### File: C:/Users/prana/full stack/frontend/src/components/AiChatbox.jsx

```jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const AiChatbox = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hi! I'm the VitalPlasma AI Assistant. How can I help?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    const updatedMessages = [...messages, { sender: 'user', text: userMsg }];
    
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chat', {
        messages: updatedMessages
      });
      
      setMessages(prev => [...prev, { sender: 'ai', text: res.data.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Error: Could not connect to AI server. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <div 
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000,
            width: '60px', height: '60px', borderRadius: '30px',
            background: 'var(--neon-blue)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            cursor: 'pointer', boxShadow: '0 0 20px rgba(0, 243, 255, 0.4)'
          }}
        >
          <span style={{ fontSize: '24px' }}>💬</span>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div 
          className="premium-card-wrapper"
          style={{
            position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000,
            width: '350px', height: '500px',
            display: 'flex', flexDirection: 'column'
          }}
        >
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
              <h3 className="neon-text-blue" style={{ margin: 0 }}>AI Assistant</h3>
              <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '18px' }}>✕</button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                  <div style={{
                    padding: '0.8rem 1rem', borderRadius: '15px',
                    background: m.sender === 'user' ? 'rgba(0, 243, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    border: m.sender === 'user' ? '1px solid rgba(0, 243, 255, 0.3)' : '1px solid var(--glass-border)',
                    color: m.sender === 'user' ? 'var(--neon-blue)' : 'var(--text-primary)'
                  }}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div style={{ alignSelf: 'flex-start', maxWidth: '80%' }}>
                  <div style={{
                    padding: '0.8rem 1rem', borderRadius: '15px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-secondary)',
                    fontStyle: 'italic'
                  }}>
                    AI is thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder="Ask me anything..."
                style={{ flex: 1, marginBottom: 0, borderRadius: '20px', padding: '0.5rem 1rem' }} 
              />
              <button type="submit" className="neon-button" style={{ padding: '0.5rem 1rem', borderRadius: '20px' }}>Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AiChatbox;

```

### File: C:/Users/prana/full stack/frontend/src/components/AntiGravityLayout.jsx

```jsx
import React from 'react';

const FloatingElement = ({ children }) => {
  return (
    <div className="premium-card-wrapper">
      {children}
    </div>
  );
};

const AntiGravityLayout = ({ children }) => {
  return (
    <div className="premium-container">
      <div style={{ position: 'relative', zIndex: 10, width: '100%', minHeight: '100vh', padding: '2rem', boxSizing: 'border-box' }}>
        {children}
      </div>
    </div>
  );
};

export { FloatingElement, AntiGravityLayout };

```

### File: C:/Users/prana/full stack/frontend/src/components/DashboardLayout.jsx

```jsx
import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const DashboardLayout = ({ children, links }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      {/* Sidebar */}
      <div className="glass-panel" style={{ 
        width: '250px', 
        borderRadius: '0', 
        borderRight: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1rem'
      }}>
        <h2 className="neon-text-blue" style={{ textAlign: 'center', marginBottom: '2rem' }}>VitalPlasma</h2>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {links.map((link, index) => {
            const isActive = location.pathname === link.path;
            return (
              <button 
                key={index}
                className="neon-button" 
                style={{ 
                  textAlign: 'left', 
                  border: 'none', 
                  backgroundColor: isActive ? 'rgba(0, 243, 255, 0.1)' : 'transparent',
                  color: isActive ? 'var(--neon-blue)' : 'var(--text-primary)'
                }}
                onClick={() => navigate(link.path)}
              >
                {link.label}
              </button>
            )
          })}
        </div>
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
          <p style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Logged in as: {user.name}</p>
          <button className="neon-button" style={{ width: '100%', borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }} onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;

```

### File: C:/Users/prana/full stack/frontend/src/contexts/AuthContext.jsx

```jsx
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, verify token and fetch user details from backend
      // For this prototype, we decode it minimally or fetch /api/auth/me
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (token) => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...res.data, token });
    } catch (error) {
      console.error('Auth error', error);
      localStorage.removeItem('token');
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data);
    return res.data;
  };

  const register = async (data) => {
    const res = await axios.post('http://localhost:5000/api/auth/register', data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

```

### File: C:/Users/prana/full stack/frontend/src/index.css

```css
:root {
  --bg-color: #0b0f19;
  --neon-blue: #00f3ff;
  --neon-green: #39ff14;
  --neon-red: #ff003c;
  --glass-bg: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --text-primary: #ffffff;
  --text-secondary: #a0aec0;
}

body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', 'Roboto', sans-serif;
  background-color: var(--bg-color);
  color: var(--text-primary);
  overflow-x: hidden;
  background-image: 
    radial-gradient(circle at 15% 50%, rgba(0, 243, 255, 0.08) 0%, transparent 50%),
    radial-gradient(circle at 85% 30%, rgba(57, 255, 20, 0.08) 0%, transparent 50%);
  background-attachment: fixed;
}

.glass-panel {
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  padding: 2rem;
}

.neon-text-blue {
  color: var(--neon-blue);
  text-shadow: 0 0 8px rgba(0, 243, 255, 0.5);
}

.neon-text-green {
  color: var(--neon-green);
  text-shadow: 0 0 8px rgba(57, 255, 20, 0.5);
}

.neon-button {
  background: transparent;
  color: var(--neon-blue);
  border: 1px solid var(--neon-blue);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 10px rgba(0, 243, 255, 0.2), inset 0 0 10px rgba(0, 243, 255, 0.1);
}

.neon-button:hover {
  background: var(--neon-blue);
  color: var(--bg-color);
  box-shadow: 0 0 20px rgba(0, 243, 255, 0.6), inset 0 0 10px rgba(0, 243, 255, 0.4);
}

.neon-button.green {
  color: var(--neon-green);
  border-color: var(--neon-green);
  box-shadow: 0 0 10px rgba(57, 255, 20, 0.2), inset 0 0 10px rgba(57, 255, 20, 0.1);
}

.neon-button.green:hover {
  background: var(--neon-green);
  color: var(--bg-color);
  box-shadow: 0 0 20px rgba(57, 255, 20, 0.6), inset 0 0 10px rgba(57, 255, 20, 0.4);
}

input, select {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--glass-border);
  color: white;
  padding: 0.75rem;
  border-radius: 8px;
  width: 100%;
  margin-bottom: 1rem;
  box-sizing: border-box;
}

input:focus, select:focus {
  outline: none;
  border-color: var(--neon-blue);
  box-shadow: 0 0 8px rgba(0, 243, 255, 0.3);
}

.premium-container {
  position: relative;
  width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
}

.premium-card-wrapper {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.premium-card-wrapper:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 40px -10px rgba(0, 243, 255, 0.3);
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: var(--bg-color);
}
::-webkit-scrollbar-thumb {
  background: var(--glass-border);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--neon-blue);
}

```

### File: C:/Users/prana/full stack/frontend/src/main.jsx

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);

```

### File: C:/Users/prana/full stack/frontend/src/pages/admin/AdminLayout.jsx

```jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const AdminLayout = () => {
  const links = [
    { label: 'Manage Users', path: '/admin' },
    { label: 'System Requests', path: '/admin/requests' },
    { label: 'Activity Logs', path: '/admin/logs' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default AdminLayout;

```

### File: C:/Users/prana/full stack/frontend/src/pages/admin/Logs.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/admin/Requests.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/admin/Users.jsx

```jsx
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../contexts/AuthContext';

const AdminUsers = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Manage Users</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--neon-blue)' }}>
                <th style={{ padding: '1rem' }}>Name</th>
                <th style={{ padding: '1rem' }}>Email</th>
                <th style={{ padding: '1rem' }}>Role</th>
                <th style={{ padding: '1rem' }}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem' }}>{u.name}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '1rem' }}><span className={u.role === 'Admin' ? 'neon-text-red' : 'neon-text-green'}>{u.role}</span></td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No users found.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;

```

### File: C:/Users/prana/full stack/frontend/src/pages/AdminPanel.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/Architecture.jsx

```jsx
import React from 'react';
import { FloatingElement } from '../components/AntiGravityLayout';
import { useNavigate } from 'react-router-dom';

const Architecture = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
        <h1 className="neon-text-blue">System Architecture & Flow</h1>
        <button className="neon-button" onClick={() => navigate('/')}>Back Home</button>
      </div>

      <div style={{ display: 'flex', gap: '4rem', marginTop: '4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <FloatingElement floatRange={15} duration={4}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-blue)' }}>
            <h3 className="neon-text-blue">Frontend</h3>
            <p>React.js</p>
            <p>Framer Motion</p>
            <p>Vite</p>
          </div>
        </FloatingElement>

        <FloatingElement floatRange={25} duration={6} delay={0.5}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-green)' }}>
            <h3 className="neon-text-green">Backend</h3>
            <p>Node.js</p>
            <p>Express.js</p>
            <p>Socket.io</p>
            <p>JWT Auth</p>
          </div>
        </FloatingElement>

        <FloatingElement floatRange={20} duration={5} delay={1}>
          <div className="glass-panel" style={{ width: '250px', textAlign: 'center', borderColor: 'var(--neon-red)' }}>
            <h3 className="neon-text-blue" style={{color: 'var(--neon-red)'}}>Database</h3>
            <p>MongoDB (Memory Server)</p>
            <p>Mongoose ODM</p>
          </div>
        </FloatingElement>
      </div>

      <h2 className="neon-text-blue" style={{ marginTop: '5rem' }}>System Flow</h2>
      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['Register', 'Login', 'Profile', 'Search', 'Notify', 'Match', 'Confirm Donation'].map((step, index) => (
          <FloatingElement key={index} floatRange={10} duration={3} delay={index * 0.2}>
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '50px' }}>
              <span className="neon-text-green">{step}</span>
            </div>
          </FloatingElement>
        ))}
      </div>
    </div>
  );
};

export default Architecture;

```

### File: C:/Users/prana/full stack/frontend/src/pages/Auth.jsx

```jsx
import React, { useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { FloatingElement } from '../components/AntiGravityLayout';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role') || 'Donor';
  const [isLogin, setIsLogin] = useState(true);
  
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: requestedRole, bloodGroup: 'O+', location: '', age: ''
  });

  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let user;
      if (isLogin) {
        user = await login(formData.email, formData.password);
      } else {
        user = await register(formData);
      }

      if (user.role === 'Donor') navigate('/donor');
      else if (user.role === 'Hospital') navigate('/hospital');
      else if (user.role === 'Admin') navigate('/admin');
    } catch (err) {
      alert('Authentication failed');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <FloatingElement floatRange={20}>
        <div className="glass-panel" style={{ width: '400px' }}>
          <h2 className="neon-text-blue" style={{ textAlign: 'center' }}>
            {isLogin ? `${formData.role} Login` : `${formData.role} Registration`}
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', marginTop: '2rem' }}>
            {!isLogin && <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />}
            <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
            <input type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            
            {!isLogin && formData.role === 'Donor' && (
              <>
                <select value={formData.bloodGroup} onChange={e => setFormData({...formData, bloodGroup: e.target.value})}>
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="O+">O+</option><option value="O-">O-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                </select>
                <input type="text" placeholder="Location/City" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                <input type="number" placeholder="Age" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} required />
              </>
            )}

            <button type="submit" className="neon-button" style={{ marginTop: '1rem' }}>
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1rem', cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </p>
        </div>
      </FloatingElement>
    </div>
  );
};

export default Auth;

```

### File: C:/Users/prana/full stack/frontend/src/pages/donor/DonorLayout.jsx

```jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const DonorLayout = () => {
  const links = [
    { label: 'Profile Overview', path: '/donor' },
    { label: 'Live Notifications', path: '/donor/notifications' },
    { label: 'Donation History', path: '/donor/history' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default DonorLayout;

```

### File: C:/Users/prana/full stack/frontend/src/pages/donor/History.jsx

```jsx
import React from 'react';

const DonorHistory = () => {
  return (
    <div>
      <h1 className="neon-text-blue" style={{ marginBottom: '2rem' }}>Donation History</h1>
      <div className="premium-card-wrapper">
        <div className="glass-panel" style={{ maxWidth: '800px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>You have no past donations recorded yet. Once you accept a request and the hospital marks it as completed, it will appear here.</p>
        </div>
      </div>
    </div>
  );
};

export default DonorHistory;

```

### File: C:/Users/prana/full stack/frontend/src/pages/donor/Notifications.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/donor/Profile.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/DonorDashboard.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/hospital/HospitalLayout.jsx

```jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const HospitalLayout = () => {
  const links = [
    { label: 'Donor Search', path: '/hospital' },
    { label: 'Plasma Requests', path: '/hospital/requests' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default HospitalLayout;

```

### File: C:/Users/prana/full stack/frontend/src/pages/hospital/Requests.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/hospital/Search.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/HospitalDashboard.jsx

```jsx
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

```

### File: C:/Users/prana/full stack/frontend/src/pages/Landing.jsx

```jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FloatingElement } from '../components/AntiGravityLayout';
import { Activity } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center' }}>
      <FloatingElement floatRange={25} duration={5}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <Activity size={64} color="var(--neon-red)" />
          <h1 style={{ fontSize: '4rem', margin: 0 }} className="neon-text-blue">VitalPlasma</h1>
        </div>
      </FloatingElement>

      <FloatingElement floatRange={10} delay={0.5}>
        <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: '3rem' }}>
          "Connecting Plasma Donors with Lives in Need"
        </p>
      </FloatingElement>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <FloatingElement floatRange={15} delay={1}>
          <button className="neon-button" onClick={() => navigate('/auth?role=Donor')}>Register as Donor</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.2}>
          <button className="neon-button green" onClick={() => navigate('/auth?role=Hospital')}>Hospital Login</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.4}>
          <button className="neon-button" style={{ borderColor: 'var(--neon-red)', color: 'var(--neon-red)' }} onClick={() => navigate('/auth?role=Admin')}>Admin Login</button>
        </FloatingElement>

        <FloatingElement floatRange={15} delay={1.6}>
          <button className="neon-button" style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-primary)' }} onClick={() => navigate('/architecture')}>View Architecture</button>
        </FloatingElement>
      </div>

      <FloatingElement floatRange={20} delay={2}>
        <div className="glass-panel" style={{ marginTop: '4rem', display: 'flex', gap: '3rem' }}>
          <div>
            <h3 className="neon-text-blue">Total Donors</h3>
            <h2>1,245</h2>
          </div>
          <div>
            <h3 className="neon-text-blue">Active Requests</h3>
            <h2>34</h2>
          </div>
          <div>
            <h3 className="neon-text-green">Successful Donations</h3>
            <h2>890</h2>
          </div>
        </div>
      </FloatingElement>
    </div>
  );
};

export default Landing;

```

### File: C:/Users/prana/full stack/frontend/vite.config.js

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

```

### File: C:/Users/prana/full stack/package.json

```json
{
  "name": "full-stack",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "dev": "concurrently \"npm run dev --prefix backend\" \"npm run dev --prefix frontend\""
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "devDependencies": {
    "concurrently": "^9.2.1"
  }
}

```
