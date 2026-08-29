# Automated Test Data Generator

> **SEQA Academic PBL Project (TAE-1)**  
> A dynamic web-based utility for generating customizable mock test datasets in JSON and CSV formats with configurable validation rules.

---

## 📌 Project Overview & Problem Statement

### Problem Statement
Software testing, quality assurance, and database design require realistic test datasets to validate application workflows, boundary conditions, edge cases, and performance metrics. Manually creating large volumes of mock records is repetitive, error-prone, and time-consuming. Generic data mock tools often lack domain-specific validation constraints or fail to preserve data templates across testing sessions.

### Project Objective
The **Automated Test Data Generator** addresses this challenge by providing a web utility for developers, QA engineers, and software testers. It allows users to visually configure dataset schemas (field names, types, validation ranges, string lengths, enum choices, dates), process payload requests through a Node.js/Express backend service, preview generated records in real time (Table and JSON code views), download datasets as clean JSON or CSV files, and persist schema configurations in a JSON database.

---

## ✨ Key Features

- **Dynamic Schema Builder**: Add, remove, and configure custom field definitions with individual validation rules.
- **Multiple Data Types**: Supports `String`, `Integer`, `Float`, `Boolean`, `Email`, `Date`, `Enum / Choice`, and `UUID`.
- **Granular Validation Constraints**:
  - `String`: Min / Max length bounds.
  - `Integer` & `Float`: Min / Max values and precision decimals.
  - `Enum`: Custom comma-separated selection lists.
  - `Date`: Custom start and end date ranges.
  - `Required / Nullable`: Toggle field requirement.
- **Quick Presets**: One-click configuration templates for *User Registration*, *Product Catalog*, *Order Data*, and *Banking Data*.
- **Real-Time Backend Generation**: Server-side data generation powered by Node.js algorithms via Express REST API (`POST /api/generate`).
- **Interactive Data Preview**:
  - **Table View**: Sticky header table with clean formatting and `null` indicators.
  - **JSON Code View**: Syntax-styled raw API JSON panel with one-click **Copy JSON** clipboard functionality.
  - **Performance Metrics**: Real-time record count, field count, execution time (ms), and payload size (KB).
- **Export Capabilities**: Direct browser downloads for formatted `.json` and `.csv` dataset files (`POST /api/export`).
- **Saved Schema DB (Persistence)**: Save schema configurations with titles, descriptions, and record counts to flat-file JSON storage (`data/schemas.json`). Loading a saved schema restores all settings and auto-generates a fresh dataset from the Express backend.
- **Form Validation UX**: Real-time client and server validation feedback with card error highlighting and clear messaging.
- **Clear Configuration Safeguard**: Confirmation dialog modal prevents accidental field clearing.

---

## 🛠️ Technologies Used

### Frontend Architecture
- **HTML5**: Semantic document structure with accessibility considerations.
- **Vanilla CSS3**: Custom design system featuring CSS variables, dark glassmorphism styling, responsive flexbox/grid, smooth micro-interactions, and custom scrollbars (no framework overhead).
- **JavaScript (ES6+)**: Modular frontend interactivity and API fetch service layer.
- **FontAwesome & Google Fonts**: Modern icon sets and typography (*Outfit*, *Plus Jakarta Sans*, *JetBrains Mono*).

### Backend Architecture
- **Node.js**: Asynchronous event-driven runtime environment.
- **Express.js**: Lightweight Web API framework hosting REST endpoints and static file delivery.
- **CORS**: Cross-Origin Resource Sharing middleware for safe API communication.

### Storage & Persistence
- **JSON File-Based Database**: `data/schemas.json` managed asynchronously via Node.js `fs/promises` API for persistence without external DB server setup.

---

## 🏗️ Project Folder Structure

```
Automated-Test-Data-Generator/
├── backend/
│   ├── controllers/
│   │   ├── dataController.js       # Handles generation and file export HTTP requests
│   │   └── schemaController.js     # Handles CRUD requests for saved schema templates
│   ├── routes/
│   │   ├── apiRoutes.js            # Main backend API router & /api/health check
│   │   ├── dataRoutes.js           # Routes for /api/generate and /api/export
│   │   └── schemaRoutes.js         # Routes for /api/schemas endpoints
│   ├── services/
│   │   ├── generatorService.js     # Server-side mock dataset generation algorithm
│   │   └── schemaService.js        # File-based CRUD logic reading/writing data/schemas.json
│   └── utils/
│       ├── csvFormatter.js         # JSON-to-CSV transformation utility
│       ├── generators.js           # Value generator functions (UUID, String, Float, Date, etc.)
│       └── validators.js           # Request payload and validation range checkers
├── data/
│   └── schemas.json                # Persistent JSON file database storing schema templates
├── frontend/
│   ├── css/
│   │   └── styles.css              # Custom styling system and dark glassmorphism theme
│   ├── js/
│   │   ├── api.js                  # Frontend API service layer interacting with Express backend
│   │   └── main.js                 # DOM handlers, state management, modal controllers & UI logic
│   └── index.html                  # Single Page Application HTML markup
├── .env.example                    # Environment variable template
├── .gitignore                      # Git exclusion rules
├── package.json                    # Project dependencies and npm execution scripts
├── README.md                       # Comprehensive project documentation
└── server.js                       # Express application entry point (serves API & static frontend)
```

---

## ⚙️ Installation & How to Run

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.0.0 or higher recommended)
- `npm` (bundled with Node.js)

### 1. Install Dependencies
Navigate to the root directory and install node modules:
```bash
npm install
```

### 2. Run the Application
Start the combined Express server (hosts both backend API endpoints and frontend static files):

```bash
# Production mode
npm start

# Development mode with auto-reload (Node --watch)
npm run dev
```

### 3. Open in Browser
Once started, access the application in your browser at:
👉 **`http://localhost:3000`**

---

## 🔄 How the Application Works

```
User Configures Schema / Loads Saved Template
                   │
                   ▼
     Frontend Validation Check (main.js)
                   │
                   ▼
     POST /api/generate (Express REST API)
                   │
                   ▼
   Data Generation Service (generatorService.js)
                   │
                   ▼
      Returns Generated JSON & Metadata
                   │
                   ▼
 Render Table / JSON View + Enable CSV/JSON Exports
```

1. **Configure Fields**: Select Quick Presets or manually add fields with data types and validation rules.
2. **Generate Test Data**: Click **Generate Test Data** to submit a request payload to `POST /api/generate`.
3. **Inspect Output**: Toggle between **Table** view and **JSON** view. Copy JSON directly to clipboard.
4. **Export Files**: Download datasets as formatted `.json` or `.csv` files via `POST /api/export`.
5. **Save & Reuse Schemas**: Save your configuration to the JSON database. Click **Saved Schemas** to view, load, or delete saved templates.

---

## 📊 Example Input & Output

### Request Payload (`POST /api/generate`)
```json
{
  "count": 2,
  "fields": [
    { "name": "product", "type": "string", "minLength": 5, "maxLength": 15, "required": true },
    { "name": "price", "type": "float", "min": 10, "max": 500, "precision": 2, "required": true },
    { "name": "category", "type": "enum", "choices": ["Electronics", "Clothing", "Books"], "required": true }
  ]
}
```

### Server Response (`200 OK`)
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "product": "Alpha bravo",
      "price": 149.99,
      "category": "Electronics"
    },
    {
      "product": "Charlie delta",
      "price": 29.50,
      "category": "Clothing"
    }
  ],
  "meta": {
    "count": 2,
    "fieldCount": 3,
    "executionTimeMs": 4
  }
}
```

---

## 🔮 Future Scope

- **Database Direct Connectors**: Direct export drivers to MongoDB, MySQL, and PostgreSQL `INSERT` statements.
- **Relational Datasets**: Foreign key mapping across multiple interconnected tables.
- **Regex Pattern Matching**: Custom Regular Expression generators for complex phone numbers, tax IDs, and SSNs.
- **API Mocking Server**: Endpoint mocking mode returning dynamic mock data for frontend testing environments.

---

## 👤 Author & Credits

- **Project**: Automated Test Data Generator (SEQA PBL Project TAE-1)
- **Architecture**: Single Express Entrypoint (`server.js`) + Modularized Backend Controllers/Services + Vanilla CSS3 & Modern JS Frontend.
