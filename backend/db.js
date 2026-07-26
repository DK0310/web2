const mongoose = require('mongoose');

// Connects to MongoDB using the URI from .env.
// It is in its own file so that server.js and seed.js can both use it.
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGODB_URI. Copy .env.example to .env and add your Atlas string.');
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
