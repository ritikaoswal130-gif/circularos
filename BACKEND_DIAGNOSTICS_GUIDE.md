# Circular OS — Backend & Device Diagnostic Foundation

This document outlines the architecture, database schema, REST API endpoints, and device diagnostic subsystem connecting the React frontend to the FastAPI backend and database.

---

## 1. Architecture Overview

```mermaid
flowchart LR
    A["React Frontend (Vite)"] -->|REST API Requests| B["FastAPI Backend (:8000)"]
    C["PC/Laptop CLI (diagnostic_runner.py)"] -->|Telemetry Payload| B
    B -->|SQLAlchemy ORM| D[("PostgreSQL / Supabase / SQLite")]
    B -->|Uploads Storage| E["Static Media (/uploads)"]
    B -->|Hardware Probes| F["Host System (psutil)"]
```

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons.
- **Backend**: FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Uvicorn.
- **Database**: PostgreSQL / Supabase supported with zero-config SQLite fallback.
- **Diagnostics**:
  - Web-based in-browser hardware benchmark & sensor probing (`src/services/deviceDiagnostics.ts`).
  - Standalone Python hardware diagnostic utility (`diagnostic_runner.py`).
  - Backend host diagnostic collector (`backend/services/diagnostics_collector.py`).

---

## 2. Database Schema

The database model contains 4 primary relational tables:

1. **`products`**:
   - `id`: VARCHAR(64) Primary Key (e.g. `DPP-8421`)
   - `name`: VARCHAR(255) Device model/name
   - `category`: VARCHAR(64) (Laptop, Smartphone, Tablet, Monitor, Printer, Small appliance)
   - `confidence`: FLOAT AI identification confidence score
   - `image_url`: VARCHAR(512) Uploaded image URL or path
   - `status`: VARCHAR(64) ('Registered', 'Collected', 'Assessed', 'In repair', 'Recovered')
   - `created_at`, `updated_at`: TIMESTAMP

2. **`assessments`**:
   - `id`: VARCHAR(64) Primary Key (e.g. `ASM-A1B2C3`)
   - `product_id`: VARCHAR(64) Foreign Key -> `products.id`
   - `condition`: VARCHAR(64) ('Excellent', 'Good', 'Fair', 'Poor', 'Extensively damaged')
   - `functional`: VARCHAR(64) ('Fully functional', 'Partially functional', 'Not functional')
   - `repairability`: VARCHAR(64) ('Repairable', 'Possibly repairable', 'Not repairable')
   - `damage`: JSON array of defect tags
   - `notes`: TEXT Inspection remarks
   - `rec_action`: VARCHAR(64) ('Reuse', 'Repair', 'Refurbish', 'Repurpose', 'Recycle')
   - `rec_reason`: TEXT Explainable recommendation reason
   - `rec_factors`: JSON array of evaluated factors
   - `is_safety_override`: BOOLEAN

3. **`diagnostics`**:
   - `id`: VARCHAR(64) Primary Key (e.g. `DIAG-XXXX`)
   - `product_id`: VARCHAR(64) Nullable Foreign Key -> `products.id`
   - `device_type`: VARCHAR(128) ('Laptop', 'Desktop PC')
   - `os_info`: VARCHAR(255) Operating system details
   - `cpu_info`: VARCHAR(255) Processor specs and core count
   - `ram_total_gb`: FLOAT Total RAM in GB
   - `ram_used_gb`: FLOAT Used RAM in GB
   - `storage_info`: JSON Partition and disk usage details
   - `battery_info`: JSON Battery percentage, charging status, and health
   - `display_info`: JSON Resolution and color depth
   - `network_info`: JSON Interfaces and host details
   - `health_score`: INTEGER (0 to 100)
   - `diagnostic_json`: JSON Complete telemetry payload
   - `summary_findings`: JSON List of component health statuses (`PASS`, `WARN`, `FAIL`)
   - `created_at`: TIMESTAMP

4. **`lifecycle_events`**:
   - `id`: VARCHAR(64) Primary Key (e.g. `EVT-XXXX`)
   - `product_id`: VARCHAR(64) Foreign Key -> `products.id`
   - `stage`: VARCHAR(64) ('Registered', 'Collected', 'Assessed', 'In repair', 'Recovered')
   - `detail`: TEXT Description of lifecycle transition
   - `location`: VARCHAR(255) Facility or hub location
   - `recorded_at`: TIMESTAMP

---

## 3. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend and Database connectivity status |
| `GET` | `/api/products` | Retrieve all product passports with assessments & events |
| `POST` | `/api/products` | Register a new product passport |
| `GET` | `/api/products/{id}` | Get specific DPP with diagnostics & history |
| `PUT` | `/api/products/{id}` | Update product information or lifecycle status |
| `DELETE` | `/api/products/{id}` | Delete product passport |
| `POST` | `/api/upload` | Multipart image upload for product pictures |
| `POST` | `/api/assessments` | Record condition assessment & calculate circularity pathway |
| `GET` | `/api/assessments/{product_id}` | Retrieve assessments for a product |
| `POST` | `/api/diagnostics` | Submit structured diagnostic result JSON |
| `GET` | `/api/diagnostics/{id}` | Get diagnostic report details |
| `GET` | `/api/products/{id}/diagnostics` | Get all diagnostic tests for a product |
| `POST` | `/api/diagnostics/run-local` | Trigger real-time host hardware telemetry scan |
| `POST` | `/api/lifecycle` | Add lifecycle traceability event |
| `GET` | `/api/lifecycle` | Retrieve full chain-of-custody ledger across all devices |
| `GET` | `/api/analytics` | Aggregated metrics, category counts, and pathway stats |
| `POST` | `/api/seed` | Seed initial demonstration records |

---

## 4. Hardware Diagnostic Utility & Telemetry

### Standardized Diagnostic JSON Schema:
```json
{
  "diagnostic_id": "DIAG-20261004155514",
  "timestamp": "2026-10-04T10:25:14Z",
  "device_type": "Laptop",
  "os_info": "Windows 11 Pro 64-bit",
  "cpu_info": "Intel Core i7-1185G7 @ 3.00GHz (8 cores)",
  "ram_total_gb": 16.0,
  "ram_used_gb": 6.2,
  "health_score": 88,
  "hardware_telemetry": {
    "os": { "system": "Windows", "release": "11", "machine": "AMD64" },
    "cpu": { "cores": 8, "usage_percent": 18.5 },
    "memory": { "total_gb": 16.0, "used_gb": 6.2, "usage_percent": 38.7 },
    "storage": [{ "device": "C:\\", "total_gb": 512.0, "free_gb": 320.0 }],
    "battery": { "percent": 82, "power_plugged": true, "is_laptop": true }
  },
  "findings": [
    { "component": "CPU", "status": "PASS", "message": "8 logical cores operational at 18.5% load." },
    { "component": "RAM", "status": "PASS", "message": "16.0 GB total RAM available." },
    { "component": "Battery", "status": "PASS", "message": "Battery at 82% (Plugged in)." }
  ],
  "recommended_maintenance": "Hardware performing within optimal circular parameters."
}
```

### Running the Standalone CLI Diagnostic Runner:
```bash
# Probes host hardware and prints colored summary
python diagnostic_runner.py

# Automatically registers a new Digital Product Passport for this machine in Circular OS
python diagnostic_runner.py --register

# Attach diagnostic findings to an existing Passport ID
python diagnostic_runner.py --product-id DPP-8421
```

---

## 5. How to Run the Application

### 1. Start the FastAPI Backend:
```bash
python start_backend.py
# Or: uvicorn backend.main:app --reload --port 8000
```
- API is live at: `http://localhost:8000`
- Interactive Swagger API Docs: `http://localhost:8000/docs`

### 2. Start the React Frontend:
```bash
npm run dev
```
- Frontend UI is live at: `http://localhost:5173`

### 3. Connect to PostgreSQL or Supabase (Optional):
In `.env` or system environment:
```env
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
```
*(If omitted, Circular OS automatically operates on local SQLite `circularos.db`)*
