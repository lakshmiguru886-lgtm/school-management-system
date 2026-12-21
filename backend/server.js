
const express = require('express');
const cors = require('cors');
const db = require('./db');

const authRoutes = require('./auth');
const schoolRoutes = require('./schools');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);

// Home Route
app.get('/', (req, res) => {
    res.send('School Management Backend is Running!');
});

// Server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
