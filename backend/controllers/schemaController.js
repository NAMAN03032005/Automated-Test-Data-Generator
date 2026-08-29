const { validateSchemaSaveRequest } = require('../utils/validators');
const {
  getAllSchemas,
  getSchemaById,
  saveSchema,
  deleteSchema
} = require('../services/schemaService');

/**
 * Controller: Get all saved schema templates
 */
async function handleGetAllSchemas(req, res) {
  try {
    const schemas = await getAllSchemas();
    return res.status(200).json({
      success: true,
      count: schemas.length,
      schemas
    });
  } catch (error) {
    console.error('Error in handleGetAllSchemas:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve schema templates from database.'
    });
  }
}

/**
 * Controller: Get schema template by ID
 */
async function handleGetSchemaById(req, res) {
  try {
    const { id } = req.params;
    const schema = await getSchemaById(id);

    if (!schema) {
      return res.status(404).json({
        success: false,
        error: `Schema template with ID "${id}" was not found.`
      });
    }

    return res.status(200).json({
      success: true,
      schema
    });
  } catch (error) {
    console.error('Error in handleGetSchemaById:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve schema template.'
    });
  }
}

/**
 * Controller: Save or update schema template
 */
async function handleSaveSchema(req, res) {
  try {
    const validation = validateSchemaSaveRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    const saved = await saveSchema(req.body);
    return res.status(200).json({
      success: true,
      message: 'Schema template saved successfully to JSON database.',
      schema: saved
    });
  } catch (error) {
    console.error('Error in handleSaveSchema:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to save schema template.'
    });
  }
}

/**
 * Controller: Delete schema template by ID
 */
async function handleDeleteSchema(req, res) {
  try {
    const { id } = req.params;
    const deleted = await deleteSchema(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: `Schema template with ID "${id}" was not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Schema template "${id}" deleted successfully.`
    });
  } catch (error) {
    console.error('Error in handleDeleteSchema:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete schema template.'
    });
  }
}

module.exports = {
  handleGetAllSchemas,
  handleGetSchemaById,
  handleSaveSchema,
  handleDeleteSchema
};
