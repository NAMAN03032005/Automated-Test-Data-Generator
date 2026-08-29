const { generateFieldValue } = require('../utils/generators');

/**
 * Generate dataset based on record count and field definitions.
 * 
 * @param {number} count Number of records to generate
 * @param {Array<Object>} fields Array of field schemas
 * @returns {Object} Generated data array and metadata
 */
function generateDataset(count, fields) {
  const recordCount = parseInt(count, 10) || 10;
  const dataset = [];

  const startTime = Date.now();

  for (let i = 0; i < recordCount; i++) {
    const record = {};
    for (const field of fields) {
      const key = field.name.trim();
      record[key] = generateFieldValue(field);
    }
    dataset.push(record);
  }

  const executionTimeMs = Date.now() - startTime;

  return {
    success: true,
    meta: {
      count: recordCount,
      fieldCount: fields.length,
      executionTimeMs,
      generatedAt: new Date().toISOString()
    },
    data: dataset
  };
}

module.exports = {
  generateDataset
};
