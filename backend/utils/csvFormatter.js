/**
 * Converts an array of JSON objects into a CSV formatted string.
 * Proper escaping for quotes, commas, and newlines.
 * 
 * @param {Array<Object>} data 
 * @returns {string} CSV formatted content
 */
function jsonToCsv(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return '';
  }

  // Extract all unique keys across all records
  const headersSet = new Set();
  data.forEach(item => {
    if (item && typeof item === 'object') {
      Object.keys(item).forEach(key => headersSet.add(key));
    }
  });

  const headers = Array.from(headersSet);
  if (headers.length === 0) return '';

  const formatCell = (val) => {
    if (val === null || val === undefined) {
      return '""';
    }
    let stringVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
    
    // If cell contains double quotes, escape them with two double quotes
    stringVal = stringVal.replace(/"/g, '""');
    
    // Always wrap in quotes for safety
    return `"${stringVal}"`;
  };

  const headerRow = headers.map(h => formatCell(h)).join(',');
  const rows = data.map(record => {
    return headers.map(header => formatCell(record[header])).join(',');
  });

  return [headerRow, ...rows].join('\n');
}

module.exports = {
  jsonToCsv
};
