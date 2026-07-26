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
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // sets secure HTTP headers
app.use(cors()); // lets the Vue dev server (a different port) call this API
app.use(express.json()); // reads JSON request bodies

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/words', wordRoutes);
app.use('/api/quiz', quizRoutes);
app.get('/', (req, res) => res.json({ message: 'Vocab API running' }));

// These two go last, after the routes, or they would catch every request.
app.use(notFound);
app.use(errorHandler);

// Only start listening once MongoDB is connected.
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
