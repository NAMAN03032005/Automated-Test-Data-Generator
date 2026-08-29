const express = require('express');
const router = express.Router();
const { handleGenerateData, handleExportData } = require('../controllers/dataController');

router.post('/generate', handleGenerateData);
router.post('/export', handleExportData);

module.exports = router;
