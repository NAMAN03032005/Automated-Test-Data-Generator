/**
 * Automated Test Data Generator - Express API & Static Server Entry Point
 * 
 * SEQA PBL Project (TAE-1)
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./backend/routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Standard Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'frontend')));

// Mount API routes under /api
app.use('/api', apiRoutes);

// Catch-all route to serve index.html for frontend
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, error: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error occurred.'
  });
});

// Start listening on port
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Automated Test Data Generator Server`);
  console.log(`🌐 Application running at: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
