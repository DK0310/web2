require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./db');
const wordRoutes = require('./routes/words');
const quizRoutes = require('./routes/quiz');
const authRoutes = require('./routes/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // secure HTTP headers
app.use(cors());              // allow the Vue dev server (different port) to call the API
app.use(express.json());     // parse JSON request bodies

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/words', wordRoutes);
app.use('/api/quiz', quizRoutes);
app.get('/', (req, res) => res.json({ message: 'Vocab API running' }));

// 404 + centralized error handling — must be registered LAST, after the routes.
app.use(notFound);
app.use(errorHandler);

// Start the server only after the DB is connected
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
