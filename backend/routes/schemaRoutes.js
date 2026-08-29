const express = require('express');
const router = express.Router();
const {
  handleGetAllSchemas,
  handleGetSchemaById,
  handleSaveSchema,
  handleDeleteSchema
} = require('../controllers/schemaController');

router.get('/', handleGetAllSchemas);
router.post('/', handleSaveSchema);
router.get('/:id', handleGetSchemaById);
router.delete('/:id', handleDeleteSchema);

module.exports = router;
