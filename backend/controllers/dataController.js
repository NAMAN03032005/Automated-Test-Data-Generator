const { validateGenerateRequest } = require('../utils/validators');
const { generateDataset } = require('../services/generatorService');
const { jsonToCsv } = require('../utils/csvFormatter');

/**
 * Endpoint controller: Generate test dataset
 */
function handleGenerateData(req, res) {
  try {
    const validation = validateGenerateRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    const { count, fields } = req.body;
    const result = generateDataset(count, fields);

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in handleGenerateData:', error);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while generating dataset.'
    });
  }
}

/**
 * Endpoint controller: Export dataset as file download (JSON or CSV)
 */
function handleExportData(req, res) {
  try {
    const { format = 'json', data = [], filename = 'test_dataset' } = req.body;

    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No data provided to export.'
      });
    }

    const cleanFilename = String(filename).replace(/[^a-zA-Z0-9_-]/g, '_');

    if (format.toLowerCase() === 'csv') {
      const csvContent = jsonToCsv(data);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}.csv"`);
      return res.status(200).send(csvContent);
    } else {
      const jsonContent = JSON.stringify(data, null, 2);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}.json"`);
      return res.status(200).send(jsonContent);
    }
  } catch (error) {
    console.error('Error in handleExportData:', error);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while processing dataset export.'
    });
  }
}

module.exports = {
  handleGenerateData,
  handleExportData
};
