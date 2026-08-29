/**
 * Schema Persistence Service - JSON File-Based Database
 * 
 * Manages CRUD operations on data/schemas.json using Node.js fs/promises API.
 */

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DB_FILE_PATH = path.join(__dirname, '../../data/schemas.json');

/**
 * Ensures data directory and schemas.json file exist
 */
async function ensureDatabaseExists() {
  const dir = path.dirname(DB_FILE_PATH);
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch (err) {
    // Ignore if directory already exists
  }

  try {
    await fs.access(DB_FILE_PATH);
  } catch (err) {
    // Write empty array if file does not exist
    await fs.writeFile(DB_FILE_PATH, JSON.stringify([], null, 2), 'utf8');
  }
}

/**
 * 1. Get all schemas from JSON file
 */
async function getAllSchemas() {
  await ensureDatabaseExists();
  try {
    const rawData = await fs.readFile(DB_FILE_PATH, 'utf8');
    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading JSON database:', err.message);
    return [];
  }
}

/**
 * 2. Get single schema by ID
 */
async function getSchemaById(id) {
  const schemas = await getAllSchemas();
  return schemas.find(s => s.id === id) || null;
}

/**
 * 3. Save new schema template to JSON file
 */
async function saveSchema(payload) {
  const schemas = await getAllSchemas();
  const timestamp = new Date().toISOString();

  const cleanedFields = payload.fields.map((f, index) => ({
    id: f.id || `field_${index + 1}`,
    name: f.name.trim(),
    type: f.type.toLowerCase(),
    min: f.min !== undefined ? Number(f.min) : undefined,
    max: f.max !== undefined ? Number(f.max) : undefined,
    minLength: f.minLength !== undefined ? Number(f.minLength) : undefined,
    maxLength: f.maxLength !== undefined ? Number(f.maxLength) : undefined,
    precision: f.precision !== undefined ? Number(f.precision) : undefined,
    choices: f.choices,
    startDate: f.startDate,
    endDate: f.endDate,
    required: f.required !== false
  }));

  const newSchema = {
    id: `schema_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    title: payload.title.trim(),
    description: (payload.description || '').trim(),
    count: payload.count !== undefined ? Number(payload.count) : (payload.recordCount !== undefined ? Number(payload.recordCount) : undefined),
    createdAt: timestamp,
    updatedAt: timestamp,
    fields: cleanedFields
  };

  schemas.unshift(newSchema);
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(schemas, null, 2), 'utf8');
  return newSchema;
}

/**
 * 4. Delete schema by ID
 */
async function deleteSchema(id) {
  const schemas = await getAllSchemas();
  const initialLength = schemas.length;

  const filteredSchemas = schemas.filter(s => s.id !== id);

  if (filteredSchemas.length === initialLength) {
    return false; // Schema ID not found
  }

  await fs.writeFile(DB_FILE_PATH, JSON.stringify(filteredSchemas, null, 2), 'utf8');
  return true;
}

module.exports = {
  getAllSchemas,
  getSchemaById,
  saveSchema,
  deleteSchema
};
