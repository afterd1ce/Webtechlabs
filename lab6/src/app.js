const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const ideasRoutes = require('./routes/ideas');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '100kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/ideas', ideasRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const body = { message: err.message || 'Internal server error' };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

module.exports = app;
