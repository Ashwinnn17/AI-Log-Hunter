# 🛡️ AI Log Hunter — AI-Powered Windows Threat Hunting Platform

> An enterprise-grade threat hunting and incident investigation platform for Windows Event Logs and Sysmon telemetry, powered by local AI (Ollama + LLaMA 3.1).

---

## 📸 Overview

AI Log Hunter is a full-stack security operations platform that enables SOC analysts and threat hunters to:

- **Upload** Windows Event Log (`.json`) files and ingest them into Elasticsearch
- **Hunt** for threats using structured filters or natural-language AI queries
- **Investigate** events with AI-generated summaries, MITRE ATT&CK mappings, and IOC extraction
- **Visualise** telemetry with interactive analytics dashboards powered by live Elasticsearch aggregations
- **Export** findings as PDF, JSON, or CSV reports auto-generated from every search session

All AI inference runs **100% locally** via Ollama — no data leaves your machine.

---

## 🏗️ Architecture

```
┌─────────────────────┐        HTTP/REST        ┌──────────────────────────┐
│   React Frontend    │ ──────────────────────▶ │   FastAPI Backend        │
│   (Vite, port 5173) │ ◀────────────────────── │   (Uvicorn, port 8000)   │
└─────────────────────┘                         └────────────┬─────────────┘
                                                             │
                                          ┌──────────────────┼──────────────────┐
                                          ▼                  ▼                  ▼
                                   ┌─────────────┐  ┌──────────────┐  ┌──────────────┐
                                   │ Elasticsearch│  │    Ollama    │  │  Log Parser  │
                                   │  (port 9200) │  │  LLaMA 3.1   │  │  (Sysmon /   │
                                   │              │  │ (port 11434) │  │  Win Events) │
                                   └─────────────┘  └──────────────┘  └──────────────┘
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 📂 **Log Upload** | Drag-and-drop JSON log ingestion with automatic log type detection (Windows Security / Sysmon) |
| 🔍 **Threat Hunt** | Structured search by process name, event ID, username, computer, provider, and time range |
| 🤖 **AI Hunt** | Natural language queries translated to Elasticsearch DSL via LLaMA 3.1 running locally on Ollama |
| 🧠 **AI Investigation** | AI-generated threat investigation summaries with risk level assessment (Low / Medium / High) |
| 🛡️ **MITRE ATT&CK** | Deterministic technique mapping from search results to the MITRE ATT&CK framework (no LLM required) |
| 🔎 **IOC Extraction** | Automated regex-based extraction of IPs, domains, URLs, file hashes, registry keys, and executables |
| 📊 **Analytics** | Live Elasticsearch aggregation dashboards: event ID distribution, top processes, top users, events over time, severity donut |
| 📄 **Reports** | Reports auto-generated on every search. Export as PDF, JSON, or CSV with a single click |

---

## 🧰 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 7 | Build tool & dev server |
| React Router 7 | Client-side routing |
| Recharts | Data visualisation |
| Axios | HTTP client |
| React Icons | Icon library |
| Vanilla CSS | Styling (CSS custom properties / variables) |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | REST API framework |
| Uvicorn | ASGI server |
| Elasticsearch (Python client) | Log storage, full-text search, and aggregations |
| Ollama + LLaMA 3.1 8B | Local AI inference for natural-language queries & investigation summaries |
| httpx | Async HTTP client for Ollama communication |
| Pydantic | Request/response schema validation |

---

## 📋 Prerequisites

Before running AI Log Hunter, make sure you have the following installed:

- **Node.js** >= 18 and **npm**
- **Python** >= 3.10
- **Elasticsearch** running locally on `http://localhost:9200`
- **Ollama** running locally on `http://localhost:11434` with the `llama3.1:8b` model pulled

```bash
# Pull the required Ollama model
ollama pull llama3.1:8b
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Ashwinnn17/AI-Log-Hunter.git
cd AI-Log-Hunter
```

### 2. Start the Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`.  
Interactive API docs: `http://localhost:8000/docs`

### 3. Start the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/upload` | Upload and ingest a JSON log file |
| `POST` | `/search` | Structured search with filters |
| `POST` | `/ai/search` | Natural language search via Ollama |
| `POST` | `/ai/investigation` | AI-generated investigation summary |
| `POST` | `/ai/mitre` | Map events to MITRE ATT&CK techniques |
| `POST` | `/ai/iocs` | Extract IOCs from events |
| `GET` | `/analytics` | Live aggregated analytics from Elasticsearch |
| `GET` | `/reports` | List all auto-generated reports |
| `GET` | `/reports/{id}/export/json` | Export a report as JSON |
| `GET` | `/reports/{id}/export/csv` | Export a report as CSV |
| `GET` | `/reports/{id}/download/pdf` | Download a report as PDF |

---

## 📁 Project Structure

```
AI-Log-Hunter/
├── backend/
│   └── app/
│       ├── api/                  # Route handlers
│       │   ├── upload.py
│       │   ├── search.py
│       │   ├── ai.py             # /ai/search endpoint
│       │   ├── investigation.py  # /ai/investigation endpoint
│       │   ├── mitre.py          # /ai/mitre endpoint
│       │   ├── ioc.py            # /ai/iocs endpoint
│       │   ├── analytics.py      # /analytics endpoint
│       │   ├── reports.py        # /reports endpoints
│       │   └── router.py
│       ├── config/               # App settings (Elasticsearch, Ollama)
│       ├── schemas/              # Pydantic request/response models
│       ├── services/
│       │   ├── ai/               # Ollama integration, prompt building
│       │   ├── elasticsearch_service.py
│       │   ├── parser_service.py # Windows/Sysmon log parser
│       │   ├── ioc_service.py
│       │   ├── mitre_service.py
│       │   ├── search_service.py
│       │   ├── analytics_service.py
│       │   ├── reports_service.py
│       │   └── upload_service.py
│       └── main.py
│
└── frontend/
    └── src/
        ├── components/           # Reusable UI components
        │   ├── Navbar/
        │   ├── Sidebar/
        │   ├── AISummaryPanel/
        │   ├── MITREPanel/
        │   ├── IOCPanel/
        │   ├── InvestigationCard/
        │   ├── ReportCard/
        │   └── ...
        ├── pages/                # Page-level views
        │   ├── UploadLogs/
        │   ├── ThreatHunt/
        │   ├── AIHunt/
        │   ├── Investigation/
        │   ├── Analytics/
        │   └── Reports/
        ├── hooks/                # Custom React hooks (API calls)
        ├── services/             # Axios service layer (one file per feature)
        ├── css/                  # Global styles and CSS variables
        └── utils/                # Constants, helpers, mock data (fallback)
```

---

## ⚙️ Configuration

The backend is configured via `backend/app/config/settings.py`:

```python
OLLAMA_URL  = "http://localhost:11434"   # Ollama server URL
MODEL_NAME  = "llama3.1:8b"             # Model to use for AI features
AI_TIMEOUT  = 60.0                       # Request timeout in seconds

BACKEND_CORS_ORIGINS = [
    "http://localhost:5173",             # Vite dev server
    "http://localhost:3000",
]
```

The Elasticsearch connection is configured in `backend/app/config/elasticsearch.py`.

---

## 🪵 Supported Log Formats

AI Log Hunter currently supports **JSON-formatted** Windows log files. The parser auto-detects the log type:

| Log Source | Detected Event IDs |
|---|---|
| Windows Security | 4624 (Logon Success), 4625 (Logon Failure), 4688 (Process Creation) |
| Sysmon | 1 (Process Create), 3 (Network Connection), 11 (File Created), 13 (Registry Set), 22 (DNS Query) |

---

## 🔐 Security Notes

- All AI inference is performed **locally** via Ollama. No log data is sent to external APIs.
- This is a development-grade application. For production deployments, add authentication, HTTPS, and proper Elasticsearch security.
- Do **not** expose the backend port publicly without a reverse proxy and authentication layer.
