const VALID_TYPES = ['string', 'integer', 'int', 'float', 'number', 'boolean', 'bool', 'email', 'date', 'enum', 'choice', 'uuid'];

/**
 * Validate field schema definition
 */
function validateFields(fields) {
  if (!Array.isArray(fields) || fields.length === 0) {
    return { valid: false, error: 'Dataset schema must contain at least one field definition.' };
  }

  const seenNames = new Set();

  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    const fieldNum = i + 1;

    if (!field || typeof field !== 'object') {
      return { valid: false, error: `Field #${fieldNum} is invalid.` };
    }

    const name = (field.name || '').trim();
    if (!name) {
      return { valid: false, error: `Field #${fieldNum} must have a non-empty field name.` };
    }

    if (seenNames.has(name.toLowerCase())) {
      return { valid: false, error: `Duplicate field name detected: "${name}". Field names must be unique.` };
    }
    seenNames.add(name.toLowerCase());

    const type = (field.type || '').toLowerCase();
    if (!VALID_TYPES.includes(type)) {
      return { valid: false, error: `Field "${name}" has unsupported data type "${field.type}".` };
    }

    // Specific validation checks per type
    if (type === 'integer' || type === 'int') {
      if (field.min !== undefined && field.max !== undefined) {
        if (parseInt(field.min, 10) > parseInt(field.max, 10)) {
          return { valid: false, error: `Field "${name}": Minimum value (${field.min}) cannot be greater than Maximum value (${field.max}).` };
        }
      }
    }

    if (type === 'float' || type === 'number') {
      if (field.min !== undefined && field.max !== undefined) {
        if (parseFloat(field.min) > parseFloat(field.max)) {
          return { valid: false, error: `Field "${name}": Minimum value (${field.min}) cannot be greater than Maximum value (${field.max}).` };
        }
      }
    }

    if (type === 'string') {
      if (field.minLength !== undefined && field.maxLength !== undefined) {
        if (parseInt(field.minLength, 10) > parseInt(field.maxLength, 10)) {
          return { valid: false, error: `Field "${name}": Minimum length (${field.minLength}) cannot be greater than Maximum length (${field.maxLength}).` };
        }
      }
    }

    if (type === 'enum' || type === 'choice') {
      let choices = field.choices;
      if (typeof choices === 'string') {
        choices = choices.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (!Array.isArray(choices) || choices.length === 0) {
        return { valid: false, error: `Field "${name}" (Enum): Please provide at least one choice option.` };
      }
    }
  }

  return { valid: true };
}

/**
 * Validate test data generation payload
 */
function validateGenerateRequest(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body payload.' };
  }

  const count = parseInt(body.count, 10);
  if (isNaN(count) || count < 1 || count > 10000) {
    return { valid: false, error: 'Record count must be an integer between 1 and 10,000.' };
  }

  return validateFields(body.fields);
}

/**
 * Validate save schema payload
 */
function validateSchemaSaveRequest(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body payload.' };
  }

  const title = (body.title || '').trim();
  if (!title) {
    return { valid: false, error: 'Schema template title is required.' };
  }

  return validateFields(body.fields);
}

module.exports = {
  validateFields,
  validateGenerateRequest,
  validateSchemaSaveRequest
};
