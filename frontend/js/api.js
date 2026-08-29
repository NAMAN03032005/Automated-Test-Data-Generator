/**
 * Automated Test Data Generator - API Service Layer
 * Interacts with Express.js Backend Endpoints
 */

const API_BASE_URL = '/api';

const API = {
  /**
   * Health Check Endpoint
   * GET /api/health
   */
  async checkHealth() {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`HTTP error status: ${response.status}`);
    }
    return await response.json();
  },

  /**
   * Dataset Generation Endpoint
   * POST /api/generate
   */
  async generateData(payload) {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Server error: ${response.status}`);
    }
    return data;
  },

  /**
   * Data Export Endpoint
   * POST /api/export
   * Triggers genuine browser download of JSON or CSV file
   */
  async exportData({ format = 'json', data = [], filename = 'mock_test_dataset' }) {
    const response = await fetch(`${API_BASE_URL}/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ format, data, filename })
    });

    if (!response.ok) {
      let errorMsg = `Export failed with status: ${response.status}`;
      try {
        const errJson = await response.json();
        if (errJson.error) errorMsg = errJson.error;
      } catch (e) {}
      throw new Error(errorMsg);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    const extension = format.toLowerCase() === 'csv' ? 'csv' : 'json';
    const cleanFilename = String(filename).replace(/[^a-zA-Z0-9_-]/g, '_');
    a.download = `${cleanFilename}.${extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(downloadUrl);
  },

  /**
   * Get all saved schema templates from JSON DB
   * GET /api/schemas
   */
  async getSchemas() {
    const response = await fetch(`${API_BASE_URL}/schemas`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to fetch schemas: ${response.status}`);
    }
    return data.schemas || [];
  },

  /**
   * Get single schema template by ID
   * GET /api/schemas/:id
   */
  async getSchemaById(id) {
    const response = await fetch(`${API_BASE_URL}/schemas/${encodeURIComponent(id)}`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to fetch schema: ${response.status}`);
    }
    return data.schema;
  },

  /**
   * Save schema template to JSON DB
   * POST /api/schemas
   */
  async saveSchema(payload) {
    const response = await fetch(`${API_BASE_URL}/schemas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to save schema: ${response.status}`);
    }
    return data;
  },

  /**
   * Delete schema template by ID
   * DELETE /api/schemas/:id
   */
  async deleteSchema(id) {
    const response = await fetch(`${API_BASE_URL}/schemas/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to delete schema: ${response.status}`);
    }
    return data;
  }
};
