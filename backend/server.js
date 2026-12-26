const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');
//authRoutes
const authRoutes = require('./routes/authRoutes');
//postRoutes
const postRoutes = require('./routes/postRoutes');
//userRoutes
const userRoutes = require('./routes/userRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

// Check Database Connection & Start Server
const PORT = process.env.PORT || 5000;

db.getConnection()
  .then((connection) => {
    console.log('MySQL Database Connected Successfully!');
    connection.release();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database Connection Failed:', err.message);
  });
