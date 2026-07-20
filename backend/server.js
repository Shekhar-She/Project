require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const jobRoutes = require('./routes/jobs');
const fabricationRoutes = require('./routes/fabrication');

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
// Auth: POST /api/auth/signup, /login, /forgot-password, /verify-otp, /reset-password
// Also available at /api/signup, /api/login, etc. (as per API spec)
app.use('/api/auth', authRoutes);
app.post('/api/signup', require('./controllers/authController').signup);
app.post('/api/login', require('./controllers/authController').login);
app.post('/api/forgot-password', require('./controllers/authController').forgotPassword);
app.post('/api/verify-otp', require('./controllers/authController').verifyOtp);
app.post('/api/reset-password', require('./controllers/authController').resetPassword);

// Users: GET/POST /api/users, PUT/DELETE /api/users/:id
app.use('/api/users', userRoutes);

// Jobs: GET/POST /api/jobs, PUT/DELETE /api/jobs/:id
app.use('/api/jobs', jobRoutes);

// Fabrication: GET/POST /api/fabrication, PUT/DELETE /api/fabrication/:id
app.use('/api/fabrication', fabricationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'EMCOBE API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`EMCOBE Server running on port ${PORT}`);
});
