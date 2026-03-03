// backend/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/whisperwall';
    await mongoose.connect(uri);
    console.log('✦ MongoDB connected');
  } catch (err) {
    console.warn('✦ MongoDB unavailable — using in-memory store:', err.message);
  }
};

module.exports = connectDB;
