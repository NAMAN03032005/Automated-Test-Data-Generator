/**
 * Automated Test Data Generator - Main Frontend Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let fieldCounter = 0;
  let lastGeneratedDataset = [];
  let lastFieldSchema = [];
  let activeView = 'table';

  // Preset Templates
  const TEMPLATE_PRESETS = {
    user: [
      { name: 'user_id', type: 'uuid', required: true },
      { name: 'full_name', type: 'string', minLength: 6, maxLength: 18, required: true },
      { name: 'email', type: 'email', required: true },
      { name: 'age', type: 'integer', min: 18, max: 65, required: true },
      { name: 'user_role', type: 'enum', choices: 'Customer, Admin, Subscriber, Manager', required: true },
      { name: 'joined_date', type: 'date', startDate: '2023-01-01', endDate: '2026-08-01', required: true }
    ],
    product: [
      { name: 'product', type: 'string', minLength: 5, maxLength: 15, required: true },
      { name: 'price', type: 'float', min: 10, max: 5000, precision: 2, required: true },
      { name: 'available', type: 'boolean', required: true },
      { name: 'category', type: 'enum', choices: 'Electronics, Clothing, Home, Books', required: true },
      { name: 'productId', type: 'uuid', required: true }
    ],
    order: [
      { name: 'order_id', type: 'uuid', required: true },
      { name: 'customer_name', type: 'string', minLength: 5, maxLength: 20, required: true },
      { name: 'total_amount', type: 'float', min: 5, max: 1000, precision: 2, required: true },
      { name: 'item_count', type: 'integer', min: 1, max: 10, required: true },
      { name: 'payment_status', type: 'enum', choices: 'Completed, Pending, Failed, Refunded', required: true },
      { name: 'order_date', type: 'date', startDate: '2025-01-01', endDate: '2026-08-28', required: true }
    ],
    banking: [
      { name: 'account_number', type: 'uuid', required: true },
      { name: 'account_holder', type: 'string', minLength: 6, maxLength: 20, required: true },
      { name: 'balance', type: 'float', min: 100, max: 50000, precision: 2, required: true },
      { name: 'account_type', type: 'enum', choices: 'Savings, Checking, Money Market', required: true },
      { name: 'is_active', type: 'boolean', required: true },
      { name: 'created_at', type: 'date', startDate: '2022-01-01', endDate: '2026-08-01', required: true }
    ]
  };

  // DOM Elements
  const fieldsContainer = document.getElementById('fields-container');
  const btnAddField = document.getElementById('btn-add-field');
  const btnClearFields = document.getElementById('btn-clear-fields');
  const btnGenerateData = document.getElementById('btn-generate-data');
  const recordCountInput = document.getElementById('record-count-input');
  const quickPillBtns = document.querySelectorAll('.pill-btn');
  const templatePillBtns = document.querySelectorAll('.btn-template-pill');

  // View Switcher & Preview Elements
  const emptyState = document.getElementById('empty-state');
  const tableContainer = document.getElementById('table-container');
  const previewTable = document.getElementById('preview-table');
  const tableHeader = document.getElementById('table-header');
  const tableBody = document.getElementById('table-body');
  const jsonContainer = document.getElementById('json-container');
  const jsonCodeBlock = document.getElementById('json-code-block');
  const btnCopyJson = document.getElementById('btn-copy-json');
  const viewSwitcher = document.getElementById('view-switcher');
  const btnViewTable = document.getElementById('btn-view-table');
  const btnViewJson = document.getElementById('btn-view-json');

  // Stats & Export Elements
  const statsBar = document.getElementById('stats-bar');
  const statRecords = document.getElementById('stat-records');
  const statFields = document.getElementById('stat-fields');
  const statTime = document.getElementById('stat-time');
  const statSize = document.getElementById('stat-size');
  const exportActions = document.getElementById('export-actions');
  const btnExportJson = document.getElementById('btn-export-json');
  const btnExportCsv = document.getElementById('btn-export-csv');

  // Header & Health
  const btnApiHealth = document.getElementById('btn-api-health');
  const healthText = document.getElementById('health-text');
  const btnOpenTemplates = document.getElementById('btn-open-templates');
  const btnSaveSchema = document.getElementById('btn-save-schema');

  // Save Schema Modal
  const saveModal = document.getElementById('save-modal');
  const saveModalClose = document.getElementById('save-modal-close');
  const saveCancelBtn = document.getElementById('save-cancel-btn');
  const saveSchemaForm = document.getElementById('save-schema-form');
  const schemaTitleInput = document.getElementById('schema-title-input');
  const schemaDescInput = document.getElementById('schema-desc-input');

  // Saved Templates Modal
  const templatesModal = document.getElementById('templates-modal');
  const templatesModalClose = document.getElementById('templates-modal-close');
  const templatesGrid = document.getElementById('templates-grid');

  // Clear Confirmation Modal
  const clearConfirmModal = document.getElementById('clear-confirm-modal');
  const clearModalClose = document.getElementById('clear-modal-close');
  const clearCancelBtn = document.getElementById('clear-cancel-btn');
  const clearConfirmBtn = document.getElementById('clear-confirm-btn');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // Initialize App
  init();

  function init() {
    setupEventListeners();
    loadDefaultInitialFields();
    checkHealthStatus();
  }

  function setupEventListeners() {
    // Dynamic field buttons
    btnAddField.addEventListener('click', () => addFieldCard());
    
    // Clear fields with confirmation modal
    btnClearFields.addEventListener('click', () => openModal(clearConfirmModal));
    clearModalClose.addEventListener('click', () => closeModal(clearConfirmModal));
    clearCancelBtn.addEventListener('click', () => closeModal(clearConfirmModal));
    clearConfirmBtn.addEventListener('click', () => {
      clearAllFields();
      closeModal(clearConfirmModal);
      showToast('Dataset configuration cleared.', 'info');
    });

    // Quick preset templates
    templatePillBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.target.getAttribute('data-template');
        loadPresetTemplate(key);
      });
    });

    // Record count quick pills
    quickPillBtns.forEach(pill => {
      pill.addEventListener('click', (e) => {
        const count = e.target.getAttribute('data-count');
        recordCountInput.value = count;
      });
    });

    // View Switcher Buttons
    btnViewTable.addEventListener('click', () => setViewMode('table'));
    btnViewJson.addEventListener('click', () => setViewMode('json'));
    btnCopyJson.addEventListener('click', handleCopyJson);

    // Main Actions
    btnGenerateData.addEventListener('click', handleGenerateDataset);
    btnExportJson.addEventListener('click', () => handleExportDownload('json'));
    btnExportCsv.addEventListener('click', () => handleExportDownload('csv'));

    // API Health Button
    btnApiHealth.addEventListener('click', checkHealthStatus);

    // Save Schema Modal
    btnSaveSchema.addEventListener('click', () => {
      const validation = validateFormFields();
      if (!validation.valid) {
        showToast(validation.error, 'error');
        return;
      }
      openModal(saveModal);
    });

    saveModalClose.addEventListener('click', () => closeModal(saveModal));
    saveCancelBtn.addEventListener('click', () => closeModal(saveModal));
    saveSchemaForm.addEventListener('submit', handleSaveSchemaSubmit);

    // Saved Templates Modal
    btnOpenTemplates.addEventListener('click', () => {
      openModal(templatesModal);
      renderSavedTemplates();
    });
    templatesModalClose.addEventListener('click', () => closeModal(templatesModal));
  }

  // --- Quick Preset Templates ---
  function loadPresetTemplate(presetKey) {
    const preset = TEMPLATE_PRESETS[presetKey];
    if (!preset) return;

    clearAllFields();
    preset.forEach(field => addFieldCard(field));
    
    let titleName = presetKey.charAt(0).toUpperCase() + presetKey.slice(1);
    if (presetKey === 'user') titleName = 'User Registration';
    if (presetKey === 'product') titleName = 'Product Catalog';
    if (presetKey === 'order') titleName = 'Order Data';
    if (presetKey === 'banking') titleName = 'Banking Data';

    showToast(`Loaded "${titleName}" preset template into builder!`, 'info');
  }

  // --- Initial Default Fields ---
  function loadDefaultInitialFields() {
    loadPresetTemplate('user');
  }

  // --- Dynamic Field Card Creation ---
  function addFieldCard(data = {}) {
    fieldCounter++;
    const cardId = `field-card-${fieldCounter}`;

    const card = document.createElement('div');
    card.className = 'field-card';
    card.id = cardId;

    const initialType = (data.type || 'string').toLowerCase();
    const initialName = data.name || `field_${fieldCounter}`;

    card.innerHTML = `
      <div class="field-main-row">
        <input type="text" class="field-name-input" placeholder="Field Name (e.g. user_id)" value="${escapeHtml(initialName)}">
        <select class="field-type-select">
          <option value="string" ${initialType === 'string' ? 'selected' : ''}>String</option>
          <option value="integer" ${initialType === 'integer' || initialType === 'int' ? 'selected' : ''}>Integer</option>
          <option value="float" ${initialType === 'float' || initialType === 'number' ? 'selected' : ''}>Float</option>
          <option value="boolean" ${initialType === 'boolean' || initialType === 'bool' ? 'selected' : ''}>Boolean</option>
          <option value="email" ${initialType === 'email' ? 'selected' : ''}>Email</option>
          <option value="date" ${initialType === 'date' ? 'selected' : ''}>Date</option>
          <option value="enum" ${initialType === 'enum' || initialType === 'choice' ? 'selected' : ''}>Enum / Choice</option>
          <option value="uuid" ${initialType === 'uuid' ? 'selected' : ''}>UUID</option>
        </select>
        <button type="button" class="btn btn-remove-field" title="Remove Field">
          <i class="fa-solid fa-times"></i>
        </button>
      </div>
      <div class="field-config-box">
        <div class="config-content"></div>
      </div>
    `;

    fieldsContainer.appendChild(card);

    const nameInput = card.querySelector('.field-name-input');
    const typeSelect = card.querySelector('.field-type-select');
    const configContainer = card.querySelector('.config-content');
    const removeBtn = card.querySelector('.btn-remove-field');

    // Remove error highlight on typing
    nameInput.addEventListener('input', () => {
      nameInput.classList.remove('input-error');
      card.classList.remove('invalid-card');
    });

    renderTypeOptions(typeSelect.value, configContainer, data);

    typeSelect.addEventListener('change', (e) => {
      renderTypeOptions(e.target.value, configContainer, data);
    });

    removeBtn.addEventListener('click', () => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(-10px)';
      setTimeout(() => card.remove(), 200);
    });
  }

  function renderTypeOptions(type, container, data = {}) {
    container.innerHTML = '';
    const typeLower = type.toLowerCase();
    let html = '';
    const isRequired = data.required !== false;

    if (typeLower === 'string') {
      html = `
        <div class="config-grid">
          <label class="config-label">Min Length
            <input type="number" class="config-input cfg-min-len" value="${data.minLength !== undefined ? data.minLength : 5}" min="1" max="500">
          </label>
          <label class="config-label">Max Length
            <input type="number" class="config-input cfg-max-len" value="${data.maxLength !== undefined ? data.maxLength : 15}" min="1" max="500">
          </label>
        </div>
      `;
    } else if (typeLower === 'integer') {
      html = `
        <div class="config-grid">
          <label class="config-label">Min Value
            <input type="number" class="config-input cfg-min" value="${data.min !== undefined ? data.min : 1}">
          </label>
          <label class="config-label">Max Value
            <input type="number" class="config-input cfg-max" value="${data.max !== undefined ? data.max : 100}">
          </label>
        </div>
      `;
    } else if (typeLower === 'float') {
      html = `
        <div class="config-grid">
          <label class="config-label">Min Value
            <input type="number" step="any" class="config-input cfg-min" value="${data.min !== undefined ? data.min : 0}">
          </label>
          <label class="config-label">Max Value
            <input type="number" step="any" class="config-input cfg-max" value="${data.max !== undefined ? data.max : 100}">
          </label>
          <label class="config-label">Decimals
            <input type="number" class="config-input cfg-precision" value="${data.precision !== undefined ? data.precision : 2}" min="0" max="6">
          </label>
        </div>
      `;
    } else if (typeLower === 'date') {
      html = `
        <div class="config-grid">
          <label class="config-label">Start Date
            <input type="date" class="config-input cfg-start-date" value="${data.startDate || '2023-01-01'}">
          </label>
          <label class="config-label">End Date
            <input type="date" class="config-input cfg-end-date" value="${data.endDate || '2026-12-31'}">
          </label>
        </div>
      `;
    } else if (typeLower === 'enum') {
      const choicesVal = Array.isArray(data.choices) ? data.choices.join(', ') : (data.choices || 'Option 1, Option 2, Option 3');
      html = `
        <div class="config-grid" style="grid-template-columns: 1fr;">
          <label class="config-label">Choices (Comma Separated)
            <input type="text" class="config-input cfg-choices" placeholder="e.g. CSE, ECE, ME" value="${escapeHtml(choicesVal)}">
          </label>
        </div>
      `;
    }

    html += `
      <label class="checkbox-row">
        <input type="checkbox" class="cfg-required" ${isRequired ? 'checked' : ''}>
        Required Field (Uncheck to allow nulls)
      </label>
    `;

    container.innerHTML = html;
  }

  function clearAllFields() {
    fieldsContainer.innerHTML = '';
    fieldCounter = 0;
  }

  // --- Validate Form Fields ---
  function validateFormFields() {
    const cards = fieldsContainer.querySelectorAll('.field-card');
    cards.forEach(c => {
      c.classList.remove('invalid-card');
      const inp = c.querySelector('.field-name-input');
      if (inp) inp.classList.remove('input-error');
    });

    if (cards.length === 0) {
      return { valid: false, error: 'Dataset must have at least one field definition.' };
    }

    const seenNames = new Set();
    const fields = [];

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const nameInput = card.querySelector('.field-name-input');
      const typeSelect = card.querySelector('.field-type-select');
      const reqCheck = card.querySelector('.cfg-required');

      const name = (nameInput ? nameInput.value : '').trim();
      const type = typeSelect ? typeSelect.value : 'string';
      const required = reqCheck ? reqCheck.checked : true;

      // 1. Empty field name validation
      if (!name) {
        nameInput.classList.add('input-error');
        card.classList.add('invalid-card');
        return { valid: false, error: 'Field name is required.' };
      }

      // 2. Duplicate field name validation
      if (seenNames.has(name.toLowerCase())) {
        nameInput.classList.add('input-error');
        card.classList.add('invalid-card');
        return { valid: false, error: 'Field names must be unique.' };
      }
      seenNames.add(name.toLowerCase());

      const fieldObj = {
        id: `fld_${i + 1}`,
        name,
        type,
        required
      };

      // 3. Validation range checks
      if (type === 'string') {
        const minLen = card.querySelector('.cfg-min-len');
        const maxLen = card.querySelector('.cfg-max-len');
        const minVal = minLen && minLen.value !== '' ? parseInt(minLen.value, 10) : 5;
        const maxVal = maxLen && maxLen.value !== '' ? parseInt(maxLen.value, 10) : 15;

        if (minVal > maxVal) {
          card.classList.add('invalid-card');
          return { valid: false, error: 'Minimum length cannot be greater than maximum length.' };
        }
        fieldObj.minLength = minVal;
        fieldObj.maxLength = maxVal;
      } else if (type === 'integer') {
        const min = card.querySelector('.cfg-min');
        const max = card.querySelector('.cfg-max');
        const minVal = min && min.value !== '' ? parseInt(min.value, 10) : 1;
        const maxVal = max && max.value !== '' ? parseInt(max.value, 10) : 100;

        if (minVal > maxVal) {
          card.classList.add('invalid-card');
          return { valid: false, error: 'Minimum value cannot be greater than maximum value.' };
        }
        fieldObj.min = minVal;
        fieldObj.max = maxVal;
      } else if (type === 'float') {
        const min = card.querySelector('.cfg-min');
        const max = card.querySelector('.cfg-max');
        const precision = card.querySelector('.cfg-precision');
        const minVal = min && min.value !== '' ? parseFloat(min.value) : 0;
        const maxVal = max && max.value !== '' ? parseFloat(max.value) : 100;
        const precVal = precision && precision.value !== '' ? parseInt(precision.value, 10) : 2;

        if (minVal > maxVal) {
          card.classList.add('invalid-card');
          return { valid: false, error: 'Minimum value cannot be greater than maximum value.' };
        }
        fieldObj.min = minVal;
        fieldObj.max = maxVal;
        fieldObj.precision = precVal;
      } else if (type === 'date') {
        const startDate = card.querySelector('.cfg-start-date');
        const endDate = card.querySelector('.cfg-end-date');
        if (startDate && startDate.value) fieldObj.startDate = startDate.value;
        if (endDate && endDate.value) fieldObj.endDate = endDate.value;
      } else if (type === 'enum') {
        const choices = card.querySelector('.cfg-choices');
        const choiceStr = choices ? choices.value.trim() : '';
        if (!choiceStr) {
          card.classList.add('invalid-card');
          return { valid: false, error: `Field "${name}" (Enum): At least one choice option must be specified.` };
        }
        fieldObj.choices = choiceStr.split(',').map(s => s.trim()).filter(Boolean);
      }

      fields.push(fieldObj);
    }

    return { valid: true, fields };
  }

  // --- View Switcher Handler ---
  function setViewMode(view) {
    activeView = view;
    if (view === 'json') {
      btnViewTable.classList.remove('active');
      btnViewJson.classList.add('active');
      tableContainer.style.display = 'none';
      jsonContainer.style.display = 'flex';
      jsonCodeBlock.querySelector('code').textContent = JSON.stringify(lastGeneratedDataset, null, 2);
    } else {
      btnViewJson.classList.remove('active');
      btnViewTable.classList.add('active');
      jsonContainer.style.display = 'none';
      tableContainer.style.display = 'block';
    }
  }

  async function handleCopyJson() {
    if (!lastGeneratedDataset || lastGeneratedDataset.length === 0) {
      showToast('No generated dataset available to copy.', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(lastGeneratedDataset, null, 2));
      showToast('Copied JSON to clipboard!', 'success');
    } catch (err) {
      showToast('Failed to copy JSON.', 'error');
    }
  }

  // --- Generate Dataset Action ---
  async function handleGenerateDataset() {
    // Validate request input
    const formValidation = validateFormFields();
    if (!formValidation.valid) {
      showToast(formValidation.error, 'error');
      return;
    }

    const count = parseInt(recordCountInput.value, 10);
    if (isNaN(count) || count < 1 || count > 10000) {
      showToast('Record count must be an integer between 1 and 10,000.', 'error');
      return;
    }

    // Set Loading state
    btnGenerateData.disabled = true;
    btnGenerateData.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating Data...`;

    try {
      const payload = { count, fields: formValidation.fields };
      const result = await API.generateData(payload);

      lastGeneratedDataset = result.data || [];
      lastFieldSchema = formValidation.fields;

      renderTablePreview(lastGeneratedDataset, lastFieldSchema);
      renderStatsBar(result.meta, lastGeneratedDataset);

      showToast(`Successfully generated ${lastGeneratedDataset.length} mock records from Express backend!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate dataset.', 'error');
    } finally {
      btnGenerateData.disabled = false;
      btnGenerateData.innerHTML = `<i class="fa-solid fa-bolt"></i> Generate Test Data`;
    }
  }

  // --- Render Preview Table & Views ---
  function renderTablePreview(data, fields) {
    if (!data || data.length === 0) {
      emptyState.style.display = 'flex';
      tableContainer.style.display = 'none';
      jsonContainer.style.display = 'none';
      viewSwitcher.style.display = 'none';
      exportActions.style.display = 'none';
      statsBar.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    viewSwitcher.style.display = 'flex';
    exportActions.style.display = 'flex';
    statsBar.style.display = 'flex';

    // Update active view visibility
    setViewMode(activeView);

    tableHeader.innerHTML = '';
    tableBody.innerHTML = '';

    // Render Column Headers
    const headerRow = document.createElement('tr');
    fields.forEach(field => {
      const th = document.createElement('th');
      th.textContent = field.name;
      headerRow.appendChild(th);
    });
    tableHeader.appendChild(headerRow);

    // Render Data Rows
    const fragment = document.createDocumentFragment();
    const displayCount = Math.min(data.length, 500);

    for (let i = 0; i < displayCount; i++) {
      const record = data[i];
      const tr = document.createElement('tr');

      fields.forEach(field => {
        const td = document.createElement('td');
        const val = record[field.name];

        if (val === null || val === undefined) {
          td.innerHTML = `<span class="null-tag">null</span>`;
        } else if (typeof val === 'boolean') {
          td.textContent = val ? 'true' : 'false';
        } else {
          td.textContent = String(val);
        }
        tr.appendChild(td);
      });

      fragment.appendChild(tr);
    }

    tableBody.appendChild(fragment);
  }

  function renderStatsBar(meta, data) {
    statRecords.textContent = meta.count || data.length;
    statFields.textContent = meta.fieldCount || 0;
    statTime.textContent = `${meta.executionTimeMs || 0} ms`;

    const jsonString = JSON.stringify(data);
    const bytes = new Blob([jsonString]).size;
    const kb = (bytes / 1024).toFixed(2);
    statSize.textContent = `${kb} KB`;
  }

  // --- Download Handler ---
  async function handleExportDownload(format) {
    if (!lastGeneratedDataset || lastGeneratedDataset.length === 0) {
      showToast('No generated data available to download.', 'error');
      return;
    }

    try {
      showToast(`Downloading ${format.toUpperCase()} dataset file...`, 'info');
      await API.exportData({
        format,
        data: lastGeneratedDataset,
        filename: 'mock_test_dataset'
      });
      showToast(`Exported ${format.toUpperCase()} file successfully!`, 'success');
    } catch (err) {
      showToast(err.message || 'Export failed.', 'error');
    }
  }

  // --- Save Schema Handler ---
  async function handleSaveSchemaSubmit(e) {
    e.preventDefault();

    const title = schemaTitleInput.value.trim();
    const description = schemaDescInput.value.trim();
    const validation = validateFormFields();
    const currentCount = parseInt(recordCountInput.value, 10);

    if (!title) {
      showToast('Schema template title is required.', 'error');
      return;
    }

    if (!validation.valid) {
      showToast(validation.error, 'error');
      return;
    }

    try {
      const payload = {
        title,
        description,
        count: isNaN(currentCount) || currentCount < 1 ? 10 : currentCount,
        fields: validation.fields
      };

      const res = await API.saveSchema(payload);
      showToast(res.message || 'Schema template saved to JSON DB!', 'success');
      closeModal(saveModal);
      schemaTitleInput.value = '';
      schemaDescInput.value = '';
    } catch (err) {
      showToast(err.message || 'Failed to save schema template.', 'error');
    }
  }

  // --- Saved Templates List Handler ---
  async function renderSavedTemplates() {
    templatesGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Loading schemas from JSON DB...</div>`;

    try {
      const schemas = await API.getSchemas();

      if (!schemas || schemas.length === 0) {
        templatesGrid.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem;">
            <p>No saved schema templates found in JSON database.</p>
          </div>
        `;
        return;
      }

      templatesGrid.innerHTML = '';
      schemas.forEach(schema => {
        const card = document.createElement('div');
        card.className = 'template-card';

        const createdDate = schema.createdAt ? new Date(schema.createdAt).toLocaleDateString() : '';

        card.innerHTML = `
          <div class="template-info">
            <h4>${escapeHtml(schema.title)}</h4>
            <p>${escapeHtml(schema.description || 'No description.')}</p>
            <div class="template-meta">
              <span><i class="fa-solid fa-columns"></i> ${schema.fields.length} Fields</span>
              <span><i class="fa-solid fa-calendar"></i> ${createdDate}</span>
            </div>
          </div>
          <div class="template-actions">
            <button class="btn btn-sm btn-primary btn-load-schema" data-id="${schema.id}">
              <i class="fa-solid fa-download"></i> Load
            </button>
            <button class="btn btn-sm btn-ghost btn-del-schema" data-id="${schema.id}" title="Delete Schema">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        `;

        templatesGrid.appendChild(card);
      });

      // Load button handlers
      templatesGrid.querySelectorAll('.btn-load-schema').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          await loadSchemaIntoForm(id);
          closeModal(templatesModal);
        });
      });

      // Delete button handlers
      templatesGrid.querySelectorAll('.btn-del-schema').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          if (confirm('Delete this schema template from JSON DB?')) {
            try {
              await API.deleteSchema(id);
              showToast('Schema template deleted from JSON DB.', 'info');
              renderSavedTemplates();
            } catch (err) {
              showToast(err.message || 'Failed to delete schema.', 'error');
            }
          }
        });
      });

    } catch (err) {
      templatesGrid.innerHTML = `<div style="grid-column: 1/-1; color: var(--accent-rose);">Error: ${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadSchemaIntoForm(id) {
    try {
      const schema = await API.getSchemaById(id);

      // Edge Case 2: Validate saved schema structure
      if (!schema || typeof schema !== 'object') {
        throw new Error('Invalid schema: could not retrieve schema definition.');
      }
      if (!Array.isArray(schema.fields) || schema.fields.length === 0) {
        throw new Error('Invalid saved schema: template contains no field definitions.');
      }

      for (let i = 0; i < schema.fields.length; i++) {
        const f = schema.fields[i];
        if (!f || typeof f !== 'object' || !f.name || !String(f.name).trim()) {
          throw new Error(`Invalid saved schema: field #${i + 1} is missing a valid name.`);
        }
      }

      // 1. Restore complete schema configuration into Dataset Configuration section
      clearAllFields();
      schema.fields.forEach(field => {
        addFieldCard(field);
      });

      // 3. Restore saved number-of-records setting if present
      if (schema.count && !isNaN(parseInt(schema.count, 10)) && parseInt(schema.count, 10) > 0) {
        recordCountInput.value = parseInt(schema.count, 10);
      } else if (schema.recordCount && !isNaN(parseInt(schema.recordCount, 10)) && parseInt(schema.recordCount, 10) > 0) {
        recordCountInput.value = parseInt(schema.recordCount, 10);
      }

      // Validate restored form fields
      const validation = validateFormFields();
      if (!validation.valid) {
        showToast(`Schema loaded into builder, but configuration error: ${validation.error}`, 'error');
        return;
      }

      // 4. Automatically send loaded schema to Express backend /api/generate
      btnGenerateData.disabled = true;
      btnGenerateData.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating Data...`;

      try {
        const count = parseInt(recordCountInput.value, 10) || 10;
        const payload = { count, fields: validation.fields };
        const result = await API.generateData(payload);

        // 5 & 6. Store and render newly generated dataset
        lastGeneratedDataset = result.data || [];
        lastFieldSchema = validation.fields;

        renderTablePreview(lastGeneratedDataset, lastFieldSchema);
        renderStatsBar(result.meta || {}, lastGeneratedDataset);

        // 9. Show success notification
        showToast("Schema loaded and fresh test data generated successfully.", 'success');
      } catch (genErr) {
        // Edge Cases 1 & 3: Generation fails or backend offline
        // Retain restored configuration visible in UI, display error notification
        console.error('Data generation failed after loading schema:', genErr);
        const errMsg = genErr.message || 'Failed to connect to backend server.';
        showToast(`Schema loaded into builder, but data generation failed: ${errMsg}`, 'error');
      } finally {
        btnGenerateData.disabled = false;
        btnGenerateData.innerHTML = `<i class="fa-solid fa-bolt"></i> Generate Test Data`;
      }

    } catch (err) {
      showToast(err.message || 'Failed to load schema template.', 'error');
    }
  }

  // --- Health Check Handler ---
  async function checkHealthStatus() {
    try {
      const health = await API.checkHealth();
      healthText.textContent = `API Online (${health.status})`;
      btnApiHealth.querySelector('.status-dot').style.background = 'var(--accent-emerald)';
    } catch (err) {
      healthText.textContent = `API Offline`;
      btnApiHealth.querySelector('.status-dot').style.background = 'var(--accent-rose)';
    }
  }

  // --- Modal Helpers ---
  function openModal(modal) {
    modal.style.display = 'flex';
  }

  function closeModal(modal) {
    modal.style.display = 'none';
  }

  // --- Toast Notification Helper ---
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `
      <i class="fa-solid ${icon}"></i>
      <span>${escapeHtml(message)}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(40px)';
      setTimeout(() => toast.remove(), 250);
    }, 4000);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
