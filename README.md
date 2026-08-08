# 🛡️ AI Log Hunter — AI-Powered Windows Threat Hunting Platform

> An enterprise-grade threat hunting and incident investigation platform for Windows Event Logs and Sysmon telemetry, powered by local AI (Ollama + LLaMA 3.1).

---

## 📸 Overview

AI Log Hunter is a full-stack security operations platform that enables SOC analysts and threat hunters to:

- **Upload** Windows Event Log (`.json`) files and ingest them into Elasticsearch
- **Hunt** for threats using structured filters or natural-language AI queries
- **Investigate** events with AI-generated summaries, MITRE ATT&CK mappings, and IOC extraction
- **Visualise** telemetry with interactive analytics dashboards
- **Export** findings as PDF, JSON, or CSV reports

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
| 🧠 **AI Investigation** | AI-generated threat investigation summaries with risk level assessment |
| 🛡️ **MITRE ATT&CK** | Automatic technique mapping from search results to the MITRE ATT&CK framework |
| 🔎 **IOC Extraction** | Automated extraction of IPs, domains, URLs, and file hashes from log events |
| 📊 **Analytics** | Interactive dashboards: Event ID distribution, top processes, top users, events over time, severity donut |
| 📄 **Reports** | Download PDF reports and export findings as JSON or CSV |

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
| Elasticsearch (Python client) | Log storage and full-text search |
| Ollama + LLaMA 3.1 8B | Local AI inference for natural-language queries & investigation |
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
git clone https://github.com/your-username/AI Log Hunter.git
cd AI Log Hunter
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
| `POST` | `/ai-search` | Natural language search via Ollama |
| `POST` | `/investigate` | AI-generated investigation summary |
| `POST` | `/mitre` | Map events to MITRE ATT&CK techniques |
| `POST` | `/ioc/extract` | Extract IOCs from events |
| `GET` | `/analytics` | Aggregated analytics data |
| `GET` | `/reports` | List all generated reports |

---

## 📁 Project Structure

```
AI Log Hunter/
├── backend/
│   └── app/
│       ├── api/                  # Route handlers
│       │   ├── upload.py
│       │   ├── search.py
│       │   ├── ai_search.py
│       │   ├── investigation.py
│       │   ├── mitre.py
│       │   ├── ioc.py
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
        ├── css/                  # Global styles and CSS variables
        └── utils/                # Constants, helpers, mock data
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

---

## 📄 License

This project is for educational and research purposes.

---

*Built for SOC analysts, by a security engineer.*
