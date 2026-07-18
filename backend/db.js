const mongoose = require('mongoose');

// Connect to MongoDB using the URI from the environment (.env).
// We keep this in its own module so server.js and seed.js can both reuse it.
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
