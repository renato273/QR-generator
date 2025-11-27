const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const qrRoutes = require('./routes/qr');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/users', userRoutes);

// Initialize database
const db = require('./database/db');
db.init();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'QR Generator API is running' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

