const express = require('express');
const router = express.Router();

const dataRoutes = require('./dataRoutes');
const schemaRoutes = require('./schemaRoutes');

// Health / Status endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Automated Test Data Generator API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount child route modules
router.use('/', dataRoutes);
router.use('/schemas', schemaRoutes);

module.exports = router;
