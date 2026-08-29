/**
 * Data Generator Functions
 * 
 * Provides mock value generation for all supported data types:
 * - String
 * - Integer
 * - Float
 * - Boolean
 * - Email
 * - Date
 * - Enum / Choice
 * - UUID
 */

const crypto = require('crypto');

// Sample words for generating realistic strings
const WORDS = [
  'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel',
  'india', 'juliet', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa',
  'quebec', 'romeo', 'sierra', 'tango', 'uniform', 'victor', 'whiskey', 'xray'
];

const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Sam', 'Chris', 'Pat', 'Riley', 'Casey', 'Dakota'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez'];
const DOMAINS = ['example.com', 'testmail.org', 'devstudio.io', 'company.net'];

/**
 * Checks if optional field should evaluate to null (15% chance if required is false)
 */
function shouldReturnNull(required) {
  if (required === false) {
    return Math.random() < 0.15;
  }
  return false;
}

/**
 * 1. String Generator
 */
function generateString(options = {}) {
  const { minLength = 5, maxLength = 15, required = true } = options;
  if (shouldReturnNull(required)) return null;

  const min = Math.max(1, parseInt(minLength, 10) || 5);
  const max = Math.max(min, parseInt(maxLength, 10) || 15);
  const targetLength = Math.floor(Math.random() * (max - min + 1)) + min;

  let text = '';
  while (text.length < targetLength) {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    text += (text ? ' ' : '') + word;
  }

  text = text.charAt(0).toUpperCase() + text.slice(1);
  if (text.length > max) {
    text = text.substring(0, max).trim();
  }
  return text;
}

/**
 * 2. Integer Generator
 */
function generateInteger(options = {}) {
  const { min = 1, max = 100, required = true } = options;
  if (shouldReturnNull(required)) return null;

  const minVal = parseInt(min, 10);
  const maxVal = parseInt(max, 10);
  const actualMin = isNaN(minVal) ? 1 : minVal;
  const actualMax = isNaN(maxVal) ? Math.max(actualMin, 100) : Math.max(actualMin, maxVal);

  // Formula: Math.floor(Math.random() * (max - min + 1)) + min
  return Math.floor(Math.random() * (actualMax - actualMin + 1)) + actualMin;
}

/**
 * 3. Float Generator
 */
function generateFloat(options = {}) {
  const { min = 0, max = 100, precision = 2, required = true } = options;
  if (shouldReturnNull(required)) return null;

  const minVal = parseFloat(min);
  const maxVal = parseFloat(max);
  const actualMin = isNaN(minVal) ? 0 : minVal;
  const actualMax = isNaN(maxVal) ? Math.max(actualMin, 100) : Math.max(actualMin, maxVal);
  const parsedPrecision = parseInt(precision, 10);
  const decimals = Math.min(6, Math.max(0, isNaN(parsedPrecision) ? 2 : parsedPrecision));

  const val = Math.random() * (actualMax - actualMin) + actualMin;
  return parseFloat(val.toFixed(decimals));
}

/**
 * 4. Boolean Generator
 */
function generateBoolean(options = {}) {
  const { required = true } = options;
  if (shouldReturnNull(required)) return null;
  return Math.random() >= 0.5;
}

/**
 * 5. Email Generator
 */
function generateEmail(options = {}) {
  const { required = true } = options;
  if (shouldReturnNull(required)) return null;

  const fname = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)].toLowerCase();
  const lname = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)].toLowerCase();
  const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
  const num = Math.floor(Math.random() * 99) + 1;

  return `${fname}.${lname}${num}@${domain}`;
}

/**
 * 6. Date Generator (YYYY-MM-DD)
 */
function generateDate(options = {}) {
  const { startDate = '2020-01-01', endDate = '2026-12-31', required = true } = options;
  if (shouldReturnNull(required)) return null;

  let startMs = Date.parse(startDate);
  let endMs = Date.parse(endDate);

  if (isNaN(startMs)) startMs = Date.parse('2020-01-01');
  if (isNaN(endMs) || endMs < startMs) endMs = startMs + 365 * 24 * 60 * 60 * 1000;

  const randomTime = Math.floor(Math.random() * (endMs - startMs + 1)) + startMs;
  return new Date(randomTime).toISOString().split('T')[0];
}

/**
 * 7. Enum / Choice Generator
 */
function generateEnum(options = {}) {
  const { choices = [], required = true } = options;
  if (shouldReturnNull(required)) return null;

  let list = Array.isArray(choices) ? choices : [];
  if (typeof choices === 'string') {
    list = choices.split(',').map(s => s.trim()).filter(Boolean);
  }

  if (list.length === 0) return 'Option_1';
  const selected = list[Math.floor(Math.random() * list.length)];

  // Numeric conversion if string is purely digits
  if (!isNaN(selected) && selected.trim() !== '') {
    return Number(selected);
  }
  return selected;
}

/**
 * 8. UUID (v4) Generator
 */
function generateUUID(options = {}) {
  const { required = true } = options;
  if (shouldReturnNull(required)) return null;
  return crypto.randomUUID();
}

/**
 * Generator Dispatcher
 */
function generateFieldValue(field) {
  const type = (field.type || 'string').toLowerCase();
  switch (type) {
    case 'string':
      return generateString(field);
    case 'integer':
    case 'int':
      return generateInteger(field);
    case 'float':
    case 'number':
      return generateFloat(field);
    case 'boolean':
    case 'bool':
      return generateBoolean(field);
    case 'email':
      return generateEmail(field);
    case 'date':
      return generateDate(field);
    case 'enum':
    case 'choice':
      return generateEnum(field);
    case 'uuid':
      return generateUUID(field);
    default:
      return generateString(field);
  }
}

module.exports = {
  generateFieldValue,
  generateString,
  generateInteger,
  generateFloat,
  generateBoolean,
  generateEmail,
  generateDate,
  generateEnum,
  generateUUID
};
