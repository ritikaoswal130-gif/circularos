# Software Requirements Specification (SRS)
## for Circular OS – AI-Powered E-Waste Management and Circularity Platform

**Document Identifier:** SRS-CIRCULAROS-2026-V1.0  
**Project Group Members:**
- **Ritika Oswal** (Student Scholar, Final Year B.E. Information Technology)
- **Aarya Dharmadhikari** (Student Scholar, Final Year B.E. Information Technology)

**Institutional Affiliation:** Department of Information Technology, Savitribai Phule Pune University (SPPU) Affiliated Institution  
**Date of Release:** October 2026  
**Status:** Approved Engineering Baseline

---

## 1. Introduction

### 1.1 Purpose
The purpose of this Software Requirements Specification (SRS) document is to provide a complete, rigorous, and verifiable technical description of the software requirements for **Circular OS – AI-Powered E-Waste Management and Circularity Platform**. This document defines the functional capabilities, external interfaces, non-functional constraints, data schemas, architectural models, and operational characteristics of the system for use by project evaluators, software engineers, test teams, academic reviewers, and system administrators.

### 1.2 Document Conventions
This document adheres to the IEEE Std 830-1998 (Recommended Practice for Software Requirements Specifications) and ISO/IEC/IEEE 29148:2018 standards.
- **Requirement Identifiers:**
  - `FR-XX`: Functional Requirement number `XX`.
  - `NFR-XX`: Non-Functional Requirement number `XX`.
  - `INT-XX`: External Interface Requirement number `XX`.
- **Priority Classifications:**
  - **High:** Core architectural requirement; mandatory for functional prototype compliance.
  - **Medium:** Operational capability enhancing system usability or automation.
  - **Low:** Optional, exploratory, or forward-looking capability.
- **Terminology & Acronyms:**
  - `DPP`: Digital Product Passport.
  - `E-Waste`: Waste Electrical and Electronic Equipment (WEEE).
  - `EPR`: Extended Producer Responsibility.
  - `TBD`: To Be Determined (indicates areas requiring physical deployment, experimental validation, or hardware procurement).
  - `Simulated / Demo`: Refers to algorithmic mock logic used in lieu of trained neural network weights.

### 1.3 Intended Audience
1. **Academic Project Evaluators & Examiners:** To evaluate architectural validity, requirement engineering rigor, and implementation fidelity against final-year BE project milestones.
2. **Project Guides & Supervisors:** To monitor developmental progress against formal milestones.
3. **Software Developers & Engineers:** To guide ongoing maintenance, model integration, and codebase evolution.
4. **Quality Assurance & Test Teams:** To formulate unit, integration, and user-acceptance test (UAT) suites.
5. **Collection Center Operators & Technicians:** To understand operational assumptions and human-machine interaction workflows.

### 1.4 Project Scope
Circular OS is an integrated digital decision-support platform designed to address the challenges of electronic waste disposition and lifecycle opacity.
- **Core Functionality:** Electronic item intake and registration, multipart condition image storage, client/host hardware diagnostic telemetry gathering, multi-criteria condition grading, explainable rule-based circularity pathway determination (Reuse, Repair, Refurbish, Repurpose, Recycle), QR-encoded Digital Product Passport generation, and persistent chain-of-custody lifecycle event logging.
- **Target Beneficiaries:** Individual device donors, collection kiosk technicians, authorized refurbishment centers, and e-waste recycling enterprises.
- **System Boundaries:** The platform acts as a technical decision-support and custody-tracking system. It does not automate industrial metallurgical recovery, physical robotic disassembly, or secondary financial marketplace escrow.

### 1.5 References
1. IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*, IEEE Computer Society, 1998.
2. ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*, Nov. 2018.
3. European Parliament, *Directive 2012/19/EU of the European Parliament and of the Council on waste electrical and electronic equipment (WEEE)*, Jul. 2012.
4. W3C, *HTML5 Web Application Technologies and System APIs*, World Wide Web Consortium, 2021.
5. P. Chapman et al., *CRISP-DM 1.0: Step-by-step data mining guide*, The CRISP-DM Consortium, 2000.

---

## 2. Overall Description

### 2.1 Product Perspective
Circular OS operates as a distributed multi-tier client-server application backed by a relational datastore and modular hardware diagnostic probes:

```mermaid
flowchart TB
    subgraph Client Tier ["Presentation Tier (React 19 + TypeScript + Vite)"]
        UI["App Shell & Navigation"]
        IDView["Stage 01: Identification & Image Upload"]
        DiagView["Stage 02: Hardware Diagnostics Probes"]
        AssView["Stage 03: Physical Condition Assessment"]
        RecView["Stage 04: Circularity Recommendation"]
        PassView["Stage 05: Digital Product Passport (QR SVG)"]
        LedView["Traceability Ledger & Timeline"]
        AnaView["Macro Analytics (Recharts)"]
        WebDiagEngine["Browser Web Telemetry Collector (deviceDiagnostics.ts)"]
    end

    subgraph Service Tier ["Application Service Tier (FastAPI + Uvicorn)"]
        API["FastAPI REST Application (backend/main.py)"]
        CircEng["Circularity Rules Engine (backend/services/circularity.py)"]
        HostDiagEng["Host Diagnostic Probes (backend/services/diagnostics_collector.py)"]
        UploadMgr["Media & Image Handler (backend/uploads)"]
    end

    subgraph CLI Tool ["Autonomous Host Probe"]
        Runner["Python Diagnostic Utility (diagnostic_runner.py)"]
    end

    subgraph Data Tier ["Persistence Tier"]
        DB[("SQLAlchemy ORM / SQLite / PostgreSQL")]
        Tables["Tables: products, assessments, diagnostics, lifecycle_events"]
    end

    UI --> IDView & DiagView & AssView & RecView & PassView & LedView & AnaView
    DiagView --> WebDiagEngine
    IDView & DiagView & AssView & RecView & PassView & LedView & AnaView -->|JSON / REST| API
    Runner -->|JSON Telemetry / REST| API
    API --> CircEng & HostDiagEng & UploadMgr
    API -->|SQLAlchemy 2.0| DB
    DB --- Tables
```

- **Implemented vs. Planned Architecture Breakdown:**
  - *Frontend Client:* Fully implemented Single-Page Application (SPA) built on React 19, Vite, and Tailwind CSS.
  - *Application Backend:* Implemented asynchronous FastAPI backend serving structured REST endpoints.
  - *Persistence Layer:* Implemented relational schema managed via SQLAlchemy ORM, operating out of `circularos.db` with native compatibility for PostgreSQL/Supabase.
  - *Hardware Diagnostics:* Dual-tier implemented (in-browser HTML5 benchmarks and host Python CLI).
  - *Vision Inference:* Simulated via rule-based classifier (`aiInferenceService.ts`); fine-tuned PyTorch/ONNX vision pipeline is planned (TBD).

### 2.2 Product Features Summary

| Feature ID | Feature Name | Description | Priority | Implementation Status |
|---|---|---|---|---|
| **FEAT-01** | Dashboard & Metrics | Visual summary of circular inventory, active pathways, and queue volume. | High | Implemented & Working |
| **FEAT-02** | Device Intake Registration | Registration portal capturing device identity, model, category, and DPP token. | High | Implemented & Working |
| **FEAT-03** | Image Upload Subsystem | Multipart file intake for visual device inspection and audit retention. | High | Implemented & Working |
| **FEAT-04** | AI Device Identification | Computer vision-based category and model identification. | High | Implemented as Simulation (`aiInferenceService.ts`) |
| **FEAT-05** | Visible Defect Detection | Automated detection of screen cracks, chassis fractures, and port damage. | Medium | Planned (Future Scope) |
| **FEAT-06** | Browser Web Diagnostics | Non-invasive client compute benchmarking, memory, WebGL, and battery status. | High | Implemented & Working |
| **FEAT-07** | Host OS Diagnostics (CLI) | Deep host OS, CPU, partition, battery, and network socket inspection. | High | Implemented & Working (`diagnostic_runner.py`) |
| **FEAT-08** | Mobile Device Diagnostics | Deep Android/iOS battery cycle and hardware inspection via ADB/WebUSB. | Low | Planned / TBD |
| **FEAT-09** | Physical Condition Triage | Multi-factor questionnaire assessing physical, functional, and repair tiers. | High | Implemented & Working |
| **FEAT-10** | Circularity Decision Engine | Explainable rule chain mapping assessment factors to circular pathways. | High | Implemented & Working |
| **FEAT-11** | Hazardous Safety Overrides | Immediate hard-coded safety override for swollen cells and water ingress. | High | Implemented & Working |
| **FEAT-12** | Digital Product Passport | Verifiable digital record synthesizing identity, condition, and telemetry. | High | Implemented & Working |
| **FEAT-13** | Dynamic QR Generation | Inline rendering of SVG/Canvas QR codes resolving to public passport URLs. | High | Implemented & Working |
| **FEAT-14** | Lifecycle Traceability Ledger| Append-only audit ledger recording stage transitions and custody locations. | High | Implemented & Working |
| **FEAT-15** | Collection Centre Queue | Operator interface to manage incoming collection batches and assign intake. | Medium | Implemented & Working |
| **FEAT-16** | Macro Circularity Analytics | Aggregate statistical reporting with dynamic Recharts bar and donut graphs. | Medium | Implemented & Working |
| **FEAT-17** | Smart Bin IoT Monitoring | Ultrasonic fill-level monitoring for municipal e-waste drop-off bins. | Low | Planned (Future Scope) |

### 2.3 User Roles and Rights

| Role | Description | Implemented Capabilities | Planned Permissions (Access Control) |
|---|---|---|---|
| **Individual User / Donor** | End consumers or enterprise employees disposing of obsolete electronic items. | Register item, upload device photo, execute browser hardware diagnostics, view generated DPP and QR code. | Role-based authentication (OAuth2 / JWT login), self-service deletion of draft records. |
| **Collection Center Operator** | Personnel stationed at drop-off kiosks and regional logistics aggregation hubs. | Inspect priority collection queue, mark items as collected, log physical intake locations, generate QR labels. | Batch intake scanning, custody handover digital signing. |
| **Diagnostic Technician** | Technical staff at testing and repair centers conducting hardware triage. | Execute host Python diagnostic probes, log component findings, record repair procedures, advance lifecycle stages. | Calibration override, component harvest logging. |
| **System Administrator** | Institutional administrators and environmental compliance auditors. | Access macro circularity analytics, view global traceability ledgers, trigger database seeding and health probes. | User management, audit log export for Extended Producer Responsibility (EPR) reporting. |

*Note on Implementation:* In the current prototype, role selection is enabled via a UI dropdown switch in the top bar to facilitate academic demonstration. Hard security barriers (JWT authentication, row-level security) are documented as planned requirements.

### 2.4 Operating Environment
- **Client Platforms:** Modern evergreen web browsers supporting ECMAScript 2022+ (Google Chrome 115+, Microsoft Edge 115+, Mozilla Firefox 115+, Apple Safari 16+).
- **Backend Host Runtime:** Python 3.11.x on Windows 10/11, Ubuntu 22.04 LTS, or macOS Sonoma.
- **Database Engine:** SQLite 3 (embedded for zero-configuration prototype testing); PostgreSQL 15+ / Supabase pooler for persistent cloud deployment.
- **Host Diagnostic Probing:** Supported on x86_64 and ARM64 computing architectures running Windows OS or Linux with standard kernel permissions.

### 2.5 Design and Implementation Constraints
1. **W3C Browser Sandboxing:** Web applications cannot execute arbitrary system instructions or inspect low-level hardware registers (e.g., Motherboard DMI, CPU core thermal diodes, S.M.A.R.T. disk sectors) from JavaScript without a native client agent.
2. **Platform Battery API Deprecation:** Mozilla Firefox and Apple Safari explicitly block the W3C Battery Status API (`navigator.getBattery()`) to mitigate user tracking and browser fingerprinting. The system must degrade gracefully when this API is rejected.
3. **Hardware Diagnostic Safety:** Diagnostic routines must remain strictly non-destructive. Destructive write benchmarking, high-voltage battery discharge cycles, and overclock stress tests are prohibited.
4. **Data Privacy & Telemetry Minimization:** Hardware probes must never inspect personal directories, user documents, browser history, MAC addresses, or personal identity credentials. Only abstract hardware operational telemetry is harvested.
5. **Academic Scope & Resource Constraints:** The project operates without access to specialized industrial recycling equipment, proprietary Apple GSX diagnostic networks, or commercial cellular diagnostic boxes.

### 2.6 User Documentation Deliverables
- **Existing Documentation:**
  - `BACKEND_DIAGNOSTICS_GUIDE.md`: Architecture guide, REST API directory, and diagnostic utility manual.
  - `test_e2e.py`: Automated end-to-end testing script.
- **Planned Academic Deliverables:**
  - Final Year Project Report (Black Book) compliant with university formatting.
  - Software Requirements Specification (SRS) (this document).
  - Project Synopsis document.
  - User and Administrator Installation & Deployment Manual.

### 2.7 Assumptions and Dependencies
- **Assumptions:** Users have access to an internet-connected device with an active web browser. Electronic items undergoing software diagnostic tests retain sufficient power to boot into an OS or web browser.
- **Dependencies:** Reliability of npm ecosystem packages (`react`, `react-router-dom`, `recharts`, `lucide-react`, `qrcode.react`) and Python libraries (`fastapi`, `uvicorn`, `sqlalchemy`, `psutil`, `pydantic`).

---

## 3. System Features

### 3.1 Electronic Item Registration & Image Upload
- **Description & Priority:** Allows users and operators to enter item specifications, upload physical condition imagery, and instantiate a unique DPP record. **Priority: High.**
- **Stimulus/Response Sequences:**
  - *Trigger:* Operator clicks "Identify an item", selects a category or drops an image file.
  - *Response:* Client displays local preview and issues `POST /api/upload`. Backend persists the file into `/backend/uploads/` and returns the static asset URI.
  - *Success Outcome:* Unique asset URL bound to draft item record.
  - *Failure Outcome:* Upload failure prompts user to retry while retaining local Data URI as fallback.
- **Functional Requirements:**
  - **FR-01:** The system shall accept device image files in standard formats (`image/jpeg`, `image/png`, `image/webp`) up to 10 MB.
  - **FR-02:** The system shall store uploaded files in a dedicated storage directory with collision-resistant UUID filenames.
  - **FR-03:** The system shall provide an automated category-based identification flow, clearly labeling simulated inference output as prototype demo mode.
  - **FR-04:** The system shall generate a unique Digital Product Passport Identifier conforming to the pattern `DPP-XXXX` (where `XXXX` is a random alphanumeric string).

### 3.2 Dual-Tier Device Hardware Diagnostics
- **Description & Priority:** Performs non-invasive system health evaluations across available hardware subsystems to formulate an objective health score (0–100). **Priority: High.**
- **Stimulus/Response Sequences:**
  - *Trigger:* User clicks "Run Browser Diagnostic" or technician runs `diagnostic_runner.py`.
  - *Response:* System executes CPU concurrency tests, virtual memory queries, WebGL GPU capability extraction, and battery charge state detection.
  - *Success Outcome:* System synthesizes a JSON telemetry payload, assigns component verdicts (`PASS`, `WARN`, `FAIL`), and computes a weighted health score.
  - *Failure Outcome:* Incompatible or blocked sensors are logged as "Unknown" without aborting the broader evaluation.
- **Functional Requirements:**
  - **FR-05:** The browser diagnostic module shall probe hardware concurrency via `navigator.hardwareConcurrency` and benchmark thread throughput using a non-blocking mathematical evaluation loop.
  - **FR-06:** The browser diagnostic module shall inspect battery charging status and percentage via `navigator.getBattery()`, handling rejection or missing API support gracefully.
  - **FR-07:** The host diagnostic module (`diagnostic_runner.py`) shall utilize `psutil` to inspect physical and logical core counts, RAM capacity and usage, mounted disk partition quotas, and system AC/battery states.
  - **FR-08:** The system shall compute a Composite Health Score ($H \in [0, 100]$) initialized at 100 with deduction penalties applied for critical utilization, extreme battery drain, and storage exhaustion.
  - **FR-09:** The system shall format the diagnostic output into a standardized JSON structure including timestamp, device metadata, component findings array, telemetry object, and recommended maintenance summary.

### 3.3 Condition Assessment & Explainable Circularity Recommendation
- **Description & Priority:** Gathers multi-evidence condition observations and executes an explainable, deterministic decision chain to determine the optimal circular disposition. **Priority: High.**
- **Stimulus/Response Sequences:**
  - *Trigger:* Technician completes condition options (Condition, Functionality, Repairability, Damage tags) and clicks "Generate circularity recommendation".
  - *Response:* Recommendation algorithm evaluates inputs against hierarchical circular economy principles and safety constraints.
  - *Success Outcome:* System outputs designated pathway (**Reuse**, **Repair**, **Refurbish**, **Repurpose**, **Recycle**), accompanied by an explicit list of contributing factors and human-readable reasoning.
  - *Failure Outcome:* Incomplete inputs prompt validation errors.
- **Functional Requirements:**
  - **FR-10:** The system shall capture physical condition ratings across five standard tiers: `Excellent`, `Good`, `Fair`, `Poor`, and `Extensively damaged`.
  - **FR-11:** The system shall capture functional status across three tiers: `Fully functional`, `Partially functional`, and `Not functional`.
  - **FR-12:** The system shall capture repairability feasibility across three tiers: `Repairable`, `Possibly repairable`, and `Not repairable`.
  - **FR-13:** The system shall enforce a **Hazardous Safety Override** rule: if the damage tags include `"Swollen battery"` or `"Water damage"`, or condition is `"Extensively damaged"`, the circularity engine shall mandate the **Recycle** pathway with safety warning flags, overriding all other criteria.
  - **FR-14:** The system shall select **Reuse** if the device is fully functional, graded Excellent or Good, and presents zero physical damage tags.
  - **FR-15:** The system shall select **Repair** if the device is partially functional with specific repairable defects and non-fatal condition grading.
  - **FR-16:** The system shall select **Refurbish** if the device exhibits multiple non-critical condition flaws requiring multi-component overhaul.
  - **FR-17:** The system shall select **Repurpose** if the device is non-functional for its primary use case but retains viable salvageable secondary modules.

### 3.4 Digital Product Passport (DPP) & Dynamic QR Generation
- **Description & Priority:** Generates an accessible, tamper-evident digital identity card for the device, enabling instant physical-to-digital linking via QR codes. **Priority: High.**
- **Stimulus/Response Sequences:**
  - *Trigger:* Operator completes intake triage and confirms creation.
  - *Response:* Client requests `POST /api/products`, stores the complete composite record in the database, and redirects to `/passport/:id`.
  - *Success Outcome:* Dynamic passport view rendering technical specifications, condition report, QR code, and lifecycle history.
  - *Failure Outcome:* API disconnection falls back to local browser state and indicates offline status.
- **Functional Requirements:**
  - **FR-18:** The system shall render a Digital Product Passport view accessible via the permanent URI pattern `/passport/:id`.
  - **FR-19:** The system shall dynamically generate an SVG/Canvas QR code encoding the absolute URL of the item's digital passport.
  - **FR-20:** The system shall provide an export utility generating a standardized plain-text passport certificate for offline printing and physical attachment.
  - **FR-21:** The passport view shall display tabs segregating general product identity, condition assessments, and linked hardware diagnostic telemetry reports.

### 3.5 Traceability Ledger & Macro Circularity Analytics
- **Description & Priority:** Maintains an append-only audit trail of custody transitions and aggregates macro-level metrics for circular economy reporting. **Priority: High.**
- **Stimulus/Response Sequences:**
  - *Trigger:* An operator marks an item as collected, adds a repair event, or updates recovery status.
  - *Response:* Client dispatches `POST /api/lifecycle`, creating an immutable event record and updating the product's active lifecycle stage.
  - *Success Outcome:* Chronological ledger updated with timestamp, event detail, and facility location.
  - *Failure Outcome:* Database conflict aborts transaction and returns HTTP 400/500 error.
- **Functional Requirements:**
  - **FR-22:** The system shall maintain an append-only `lifecycle_events` table recording event ID, foreign key `product_id`, stage name, descriptive details, geographic location, and ISO-8601 UTC timestamp.
  - **FR-23:** The system shall support five standard lifecycle stages: `Registered`, `Collected`, `Assessed`, `In repair`, and `Recovered`.
  - **FR-24:** The system shall compute real-time circularity analytics via `GET /api/analytics`, including total inventory count, ready-for-recovery count, active repair pathway tally, category distribution array, pathway donut distribution array, and fleet-wide average hardware health score.

---

## 4. External Interface Requirements

### 4.1 User Interfaces

```
+----------------------------------------------------------------------------------------------------+
|  [Leaf] Circular OS                CIRCULARITY WORKSPACE              [Online] [Sync] [Role Selector]|
+-------------------+--------------------------------------------------------------------------------+
|  Overview         |  E-WASTE DECISION SUPPORT & DIAGNOSTICS                                        |
|  Identify item    |  Give every device a second story.                                             |
|  Diagnostics      |  [Identify an item ->]   [Run Device Diagnostics]                              |
|  Product passports+--------------------------------------------------------------------------------+
|  Lifecycle records|  [ 4 Tracked ]   [ 1 Ready Recovery ]   [ 1 Repair Pathways ]   [ 2 In Queue ] |
|  Collection centre+--------------------------------------------------------------------------------+
|  Analytics        |  CIRCULAR LIFECYCLE WORKFLOW           |  DATABASE PASSPORTS (Recent)          |
|                   |  01 Identify  -> 02 Diagnose           |  - Lenovo ThinkPad T480 [In repair]   |
|                   |  03 Assess    -> 04 Decide             |  - Apple iPad Air (3rd) [Collected]   |
|                   |  05 Track     -> 06 Recover            |  - Dell UltraSharp 24"  [Recovered]   |
+-------------------+----------------------------------------+---------------------------------------+
```

1. **Dashboard (`/dashboard`):**
   - *Purpose:* Primary overview of circular performance metrics and workflow stages.
   - *UI Components:* Top status bar with backend health badge, hero banner, 4 metric cards, workflow progress map, and recent passport list.
   - *Status:* Implemented and fully functional.
2. **Device Identification & Intake (`/identify`):**
   - *Purpose:* Registering electronic hardware and capturing inspection photos.
   - *UI Components:* Drag-and-drop file upload zone, category selection grid (6 categories), and simulated identification result card.
   - *Status:* Implemented (image upload functional; classification simulated).
3. **Hardware Diagnostics Suite (`/diagnostics`):**
   - *Purpose:* Running browser hardware benchmarks and host diagnostic probes.
   - *UI Components:* Radial health score meter (0–100%), telemetry metric cards (CPU, RAM, Battery, Display), component findings list (`PASS`/`WARN`/`FAIL`), and interactive JSON telemetry viewer.
   - *Status:* Implemented and fully functional.
4. **Physical Condition Assessment (`/assessment`):**
   - *Purpose:* Logging physical defects, functional state, and repairability.
   - *UI Components:* Dropdown selects for condition, functional state, and repairability; multi-checkbox damage selector; hazard notice alert banner; technician notes textarea.
   - *Status:* Implemented and fully functional.
5. **Circularity Recommendation (`/recommendation`):**
   - *Purpose:* Displaying algorithmic triage output with human-readable rationale.
   - *UI Components:* Color-coded circular pathway symbol, bold recommendation title, justification paragraph, factor checklist, safety override alert.
   - *Status:* Implemented and fully functional.
6. **Digital Product Passport (`/passport/:id`):**
   - *Purpose:* Publicly accessible digital passport and physical linking.
   - *UI Components:* Two-column layout with product specifications, condition assessment, circular decision, dynamic SVG QR code, plain-text export button, hardware diagnostic tab, and interactive lifecycle event timeline.
   - *Status:* Implemented and fully functional.
7. **Product Registry (`/products`):**
   - *Purpose:* Searchable and filterable table of all tracked items.
   - *UI Components:* Live search input, category dropdown filter, tabular rows with status badges, and record deletion triggers.
   - *Status:* Implemented and fully functional.
8. **Traceability Ledger (`/lifecycle`):**
   - *Purpose:* Complete chronological audit trail across all registered equipment.
   - *UI Components:* Chronological timeline displaying event stages, actor notes, timestamps, and locations.
   - *Status:* Implemented and fully functional.
9. **Collection Centre Queue (`/collection`):**
   - *Purpose:* Triage intake management for field logistics operators.
   - *UI Components:* Filtered queue displaying pending items (`Registered` or `Collected`), with one-click "Mark Collected" status update actions.
   - *Status:* Implemented and fully functional.
10. **Analytics Dashboard (`/analytics`):**
    - *Purpose:* Executive circularity insights.
    - *UI Components:* Metric cards, Recharts vertical Bar Chart for item categories, Recharts Pie Chart for pathway distribution, and hub count.
    - *Status:* Implemented and fully functional.

### 4.2 Hardware Interfaces
- **Current Software-Based Probing Interfaces:**
  - *Browser Telemetry Probes:* Uses standard browser sandboxed APIs (`navigator.hardwareConcurrency`, `performance.now()`, `(navigator).deviceMemory`, `navigator.getBattery()`, WebGL Canvas rendering context).
  - *Host System Calls:* Standalone Python utility uses Python standard library `platform`, `socket`, and `psutil` interacting with OS kernel tables (`/proc` on Linux, Win32 WMI/Performance Counters on Windows).
- **Proposed Future Hardware Interfaces (TBD):**
  - *Mobile USB Debugging Interface:* Android Debug Bridge (ADB) daemon over WebUSB to read mobile battery cycle counts without rooting.
  - *Smart Intake Bin Microcontroller:* ESP32 microcontroller with HC-SR04 ultrasonic sensor and load-cell sensor transmitting bin fill levels via MQTT over Wi-Fi.

### 4.3 Software Interfaces
- **Frontend Dependencies (`package.json`):**
  - `react` (v19.0.0) & `react-dom`: Declarative UI component tree.
  - `react-router-dom` (v7.1.1): Dynamic client-side routing.
  - `recharts` (v2.15.0): Composable charting framework.
  - `lucide-react` (v0.468.0): Production iconography.
  - `qrcode.react` (v4.2.0): Canvas/SVG QR generation.
  - `tailwindcss` (v4.0.0): Utility styling engine.
- **Backend Dependencies (`requirements.txt`):**
  - `fastapi` (v0.124.4): Asynchronous web framework.
  - `uvicorn` (v0.33.0): ASGI server.
  - `sqlalchemy` (v2.0.51): Relational database abstraction.
  - `psycopg2-binary` (v2.9.13): PostgreSQL driver for Supabase.
  - `pydantic` (v2.12.5) & `pydantic-settings`: Data validation schemas.
  - `psutil` (v7.2.2): System process and hardware monitoring library.
  - `python-multipart` & `pillow`: Media intake handling.

### 4.4 Communication Protocols and Interfaces
- **HTTP/1.1 & HTTP/2 over TLS (HTTPS):** All client-to-backend REST API communication is conducted using JSON serialization (`application/json`) and multipart form encoding (`multipart/form-data`) over standard HTTP/REST.
- **CORS Protocol:** Cross-Origin Resource Sharing is implemented in `backend/main.py` allowing secure cross-domain requests from authorized web origins (`http://localhost:5173`, `http://127.0.0.1:5173`).
- **Proposed IoT Protocol (TBD):** MQTT over WebSockets (TCP 1883/8883) for low-power smart bin status telemetry.

---

## 5. Other Non-Functional Requirements

### 5.1 Performance Requirements
- **NFR-01 (API Response Latency):** Core REST API endpoints (`/api/products`, `/api/health`, `/api/lifecycle`) shall respond within 250 milliseconds under standard nominal loads (< 50 concurrent requests) when running against local SQLite or indexed PostgreSQL.
- **NFR-02 (Frontend Bundle & Rendering Performance):** The client application shall load and achieve First Contentful Paint (FCP) within 1.5 seconds over standard broadband networks. The compiled production bundle shall not exceed 1 MB gzip compressed.
- **NFR-03 (Diagnostic Probe Execution Time):** The browser hardware telemetry suite shall complete execution within 1.5 seconds without causing UI frame drops or blocking main-thread responsiveness.
- **NFR-04 (File Upload Handling):** The image upload subsystem shall process and persist images up to 10 MB within 2.0 seconds under standard local network conditions.

### 5.2 Safety Requirements
- **NFR-05 (Hazardous Battery Protocol):** The system shall never recommend DIY battery servicing, charging, or unauthorized dismantling for devices tagged with swollen batteries, thermal scorching, or severe physical crushing.
- **NFR-06 (Non-Destructive Diagnostic Testing):** Hardware diagnostic routines must never execute destructive disk write cycles, continuous thermal maximum stress testing, or unauthorized firmware modifications that could induce hardware failure.
- **NFR-07 (Visual Assessment Disclaimers):** Every passport, recommendation, and assessment screen shall clearly display an explicit academic disclaimer stating that algorithmic recommendations do not substitute for certified high-voltage or chemical hazardous materials inspection.

### 5.3 Security Requirements
- **NFR-08 (Input Sanitization & Injection Defense):** All incoming REST API payloads shall be validated against strict Pydantic v2 schemas to prevent SQL injection, cross-site scripting (XSS), and buffer overflows.
- **NFR-09 (Secure File Upload Validation):** Uploaded files shall be verified for valid image MIME types and assigned system-generated UUID filenames. Direct execution permissions on upload directories shall be disabled.
- **NFR-10 (Telemetry Privacy Minimization):** Diagnostic probes shall be strictly restricted to abstract hardware operational metrics. The system shall never inspect, access, or harvest personal user documents, browsing history, private keys, or credentials.
- **NFR-11 (Role-Based Access Control - Planned):** In the production deployment, administrative endpoints (database seeding, passport deletion) shall require authenticated JWT bearer tokens with verified administrative claims.

### 5.4 Software Quality Attributes
- **NFR-12 (Usability & Accessibility):** The user interface shall adhere to responsive design principles, supporting desktop screens (1920x1080), tablets, and mobile displays (min-width 320px). Color contrast ratios for informational badges shall meet WCAG 2.1 AA standards.
- **NFR-13 (Explainability & Auditability):** Circularity recommendations shall never present opaque black-box verdicts; every recommendation must be accompanied by an explicit list of contributing decision factors and rationale.
- **NFR-14 (Portability):** The backend application shall operate across POSIX-compliant Linux, Windows 10/11, and macOS environments without requiring platform-specific binary dependencies.
- **NFR-15 (Fault Tolerance & Graceful Degradation):** If the backend REST service or database becomes unreachable, the client frontend shall gracefully notify the user via a persistent visual connection pill, allowing read access to cached browser records without catastrophic crash.

---

## 6. Other Requirements

### 6.1 Data Retention & EPR Compliance
- **OR-01:** Product passport records and associated lifecycle audit events shall be retained indefinitely in the relational database to satisfy Extended Producer Responsibility (EPR) reporting regulations. Soft-deletion flags shall be used in production rather than destructive physical record drops.

### 6.2 Academic Demonstration Requirements
- **OR-02:** The system shall include an automated database seeding utility (`POST /api/seed`) capable of populating realistic electronic product lifecycle records across diverse circular pathways (Repair, Reuse, Recycle) to enable instant evaluation during academic project vivas.

---

## Appendix A: Terminology / Glossary / Definitions

- **Circularity / Circular Economy:** An industrial economic model restorative by intention and design, aiming to keep products, components, and materials at their highest utility and value at all times.
- **Digital Product Passport (DPP):** A structured electronic identity record that gathers product-specific data across its entire lifecycle, enabling traceability and circular decision-making.
- **Extended Producer Responsibility (EPR):** An environmental policy approach in which a producer’s responsibility for a product is extended to the post-consumer stage of a product’s life cycle.
- **Hazardous Safety Override:** An automated hard-coded rule that supersedes standard economic or circular recovery logic to enforce immediate safe disposal of dangerous hardware.
- **Lifecycle Event:** A timestamped, immutable record representing a physical or administrative custody transition of an electronic item.
- **Non-Invasive Diagnostic:** Hardware assessment performed via software query protocols without physically opening, disassembling, or stress-damaging the target machinery.
- **psutil:** Cross-platform Python process and system monitoring library providing access to system resource utilization.
- **Refurbishment:** The process of restoring an item to satisfactory working condition by repairing major faults, replacing worn modules, and cleaning cosmetic surfaces.
- **Repurposing:** Utilizing discarded hardware or its operational sub-assemblies for a purpose distinct from its original manufactured function (e.g., converting an old laptop into a home media server).
- **WEEE:** Waste Electrical and Electronic Equipment.

---

## Appendix B: Analysis Models

### B.1 Use Case Diagram (PlantUML / Mermaid)

```mermaid
flowchart LR
    User(["Individual User / Donor"])
    Tech(["Diagnostic Technician"])
    Recycler(["Collection Operator / Recycler"])
    Admin(["System Administrator"])

    subgraph CircularOS ["Circular OS System Boundary"]
        UC1["Register Electronic Item"]
        UC2["Upload Item Photo"]
        UC3["Run Hardware Diagnostics"]
        UC4["Perform Physical Assessment"]
        UC5["Generate Circularity Recommendation"]
        UC6["View & Export DPP Passport"]
        UC7["Scan / Verify QR Code"]
        UC8["Log Lifecycle Custody Event"]
        UC9["View Traceability Ledger"]
        UC10["Manage Collection Queue"]
        UC11["Inspect Macro Analytics"]
        UC12["Trigger DB Seeding / Health"]
    end

    User --> UC1 & UC2 & UC3 & UC6 & UC7
    Tech --> UC3 & UC4 & UC5 & UC6 & UC8
    Recycler --> UC7 & UC8 & UC10
    Admin --> UC9 & UC11 & UC12
```

### B.2 System Architecture Diagram

```mermaid
graph TD
    subgraph Client ["Client Browser Layer"]
        A["React 19 SPA"]
        B["Tailwind CSS UI"]
        C["Web Diagnostics Engine"]
        D["Recharts Analytics"]
    end

    subgraph Gateway ["Transport & Protocol Layer"]
        E["HTTP/REST API"]
        F["Static Media Serving (/uploads)"]
    end

    subgraph Server ["FastAPI Backend Layer"]
        G["FastAPI Router"]
        H["Pydantic Schemas"]
        I["Circularity Decision Logic"]
        J["Host Diagnostics Service"]
    end

    subgraph Data ["Storage & Persistence"]
        K[("SQLAlchemy 2.0 ORM")]
        L[("SQLite / PostgreSQL Database")]
        M["Local File Storage (/uploads)"]
    end

    A <--> E
    C --> A
    B --> A
    D --> A
    E <--> G
    F <--> M
    G --> H
    G --> I
    G --> J
    G <--> K
    K <--> L
```

### B.3 Data Flow Diagrams (DFD)

#### Level-0 DFD (Context Diagram)

```mermaid
flowchart TD
    User(["Device Donor / Technician"]) -->|Device specs, condition, photos, telemetry| CircularOS["Circular OS Decision Platform"]
    CircularOS -->|Product Passports, QR codes, recommendations, analytics| User
    CircularOS -->|Archived audit records & custody logs| Regulator(["EPR Compliance / Recycler"])
```

#### Level-1 DFD (Decomposed System Processes)

```mermaid
flowchart TD
    User(["Device Operator / Technician"])

    P1["1.0 Device Registration & Photo Intake"]
    P2["2.0 Diagnostic Telemetry Gathering"]
    P3["3.0 Condition Assessment & Safety Triage"]
    P4["4.0 Circularity Recommendation Engine"]
    P5["5.0 DPP Publication & QR Encoding"]
    P6["6.0 Lifecycle Event Ledger Logging"]
    P7["7.0 Analytics Aggregation"]

    D1[("D1: Products Store")]
    D2[("D2: Diagnostics Store")]
    D3[("D3: Assessments Store")]
    D4[("D4: Lifecycle Events Store")]
    D5[("D5: Image Upload Store")]

    User -->|Device details & images| P1
    P1 -->|Store Image| D5
    P1 -->|Register DPP record| D1

    User -->|Initiate diagnostic scan| P2
    P2 -->|Save diagnostic telemetry| D2

    User -->|Input condition & damage tags| P3
    P3 -->|Store assessment| D3

    D3 & D2 -->|Assessment factors & health score| P4
    P4 -->|Recommendation rationale| D3

    D1 & D3 & D2 -->|Compile passport data| P5
    P5 -->|Render QR passport| User

    User -->|Status changes & location| P6
    P6 -->|Append audit event| D4
    P6 -->|Update product status| D1

    D1 & D3 & D4 -->|Aggregate counts| P7
    P7 -->|Display metrics & charts| User
```

### B.4 Activity Diagram: Circular Intake & Decision Lifecycle

```mermaid
flowchart TD
    Start([Start Device Intake]) --> Reg[Register Item Identity & Category]
    Reg --> Img[Upload Inspection Photo]
    Img --> Diag[Execute Hardware Diagnostics Probes]
    Diag --> Score[Compute Diagnostic Health Score]
    Score --> CheckCond[Perform Physical Condition Assessment]
    CheckCond --> SafetyCheck{Swollen Battery OR Water Damage OR Damaged?}
    
    SafetyCheck -- Yes --> Override[Trigger Safety Override: Action = RECYCLE]
    SafetyCheck -- No --> CheckReuse{Fully Functional AND Good/Exc Condition?}
    
    CheckReuse -- Yes --> ActReuse[Action = REUSE]
    CheckReuse -- No --> CheckRepair{Partially Functional AND Repairable?}
    
    CheckRepair -- Yes --> ActRepair[Action = REPAIR]
    CheckRepair -- No --> CheckRefurb{Partially Functional AND Fair/Poor?}
    
    CheckRefurb -- Yes --> ActRefurb[Action = REFURBISH]
    CheckRefurb -- No --> CheckRepurpose{Not Functional BUT Non-Poor Condition?}
    
    CheckRepurpose -- Yes --> ActRepurpose[Action = REPURPOSE]
    CheckRepurpose -- No --> ActRecycle[Action = RECYCLE: Fallback Material Recovery]

    Override & ActReuse & ActRepair & ActRefurb & ActRepurpose & ActRecycle --> GenDPP[Generate Digital Product Passport & QR Code]
    GenDPP --> LogEvt[Append Registered Event to Lifecycle Ledger]
    LogEvt --> End([Item Ready for Physical Logistics])
```

### B.5 Sequence Diagram: Diagnostic Run & DPP Generation

```mermaid
sequenceDiagram
    actor Tech as Technician
    participant Browser as React Frontend
    participant HostDiag as Python Diagnostic Utility
    participant API as FastAPI Backend
    participant DB as Relational Database

    Tech->>Browser: Select "Run Browser Diagnostic"
    Browser->>Browser: Run CPU Benchmark & Battery/Memory Probes
    Browser->>API: POST /api/diagnostics/run-local (optional host check)
    API->>API: Gather psutil Host Telemetry
    API-->>Browser: Return Host Diagnostic JSON
    Browser->>Browser: Compute Composite Health Score (0-100)
    Browser->>Tech: Display Component Verdicts & Score Meter
    
    Tech->>Browser: Enter Condition Assessment & Submit
    Browser->>API: POST /api/products (Item Data + Assessment)
    API->>API: Execute calculate_recommendation()
    API->>DB: INSERT into products
    API->>DB: INSERT into assessments
    API->>DB: INSERT into lifecycle_events (Registered)
    DB-->>API: Confirm Records Created
    API-->>Browser: Return Created Product Response (ID, Rec, Passport)
    Browser->>Browser: Render SVG QR Code & DPP View
    Browser->>Tech: Present Verifiable Digital Product Passport
```

### B.6 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    PRODUCTS ||--o{ ASSESSMENTS : "evaluated by"
    PRODUCTS ||--o{ DIAGNOSTICS : "tested by"
    PRODUCTS ||--o{ LIFECYCLE_EVENTS : "tracked by"

    PRODUCTS {
        varchar id PK "e.g. DPP-8421"
        varchar name "Model name"
        varchar category "Laptop, Smartphone, etc."
        float confidence "Identification score"
        varchar image_url "Path to stored photo"
        varchar status "Registered, Collected, etc."
        datetime created_at "Timestamp"
        datetime updated_at "Timestamp"
    }

    ASSESSMENTS {
        varchar id PK "e.g. ASM-XXXX"
        varchar product_id FK "References products.id"
        varchar condition "Excellent, Good, Fair, etc."
        varchar functional "Fully, Partially, Not functional"
        varchar repairability "Repairable, etc."
        json damage "Defect tags array"
        text notes "Technician remarks"
        varchar rec_action "Reuse, Repair, etc."
        text rec_reason "Explanation text"
        json rec_factors "Factor array"
        boolean is_safety_override "Safety boolean"
        datetime created_at "Timestamp"
    }

    DIAGNOSTICS {
        varchar id PK "e.g. DIAG-XXXX"
        varchar product_id FK "References products.id"
        varchar device_type "Laptop, Desktop PC, etc."
        varchar os_info "OS specifications"
        varchar cpu_info "Processor model and cores"
        float ram_total_gb "Total RAM in GB"
        float ram_used_gb "RAM utilized"
        json storage_info "Partitions details"
        json battery_info "Battery health telemetry"
        json display_info "Resolution and GPU"
        json network_info "Interface addresses"
        int health_score "0 to 100"
        json diagnostic_json "Complete payload"
        json summary_findings "PASS/WARN/FAIL list"
        datetime created_at "Timestamp"
    }

    LIFECYCLE_EVENTS {
        varchar id PK "e.g. EVT-XXXX"
        varchar product_id FK "References products.id"
        varchar stage "Registered, Collected, etc."
        text detail "Event description"
        varchar location "Facility / Hub name"
        datetime recorded_at "Timestamp"
    }
```

---

## Appendix C: Issues List & Traceability Matrix

| Issue ID | Description | Impact | Current Status | Resolution / Action Plan |
|---|---|---|---|---|
| **ISSUE-01** | **Computer Vision Inference Model Integration** | High | Simulated | Current prototype uses demo classification (`aiInferenceService.ts`). Action: Train YOLOv8 model on e-waste imagery dataset; expose via FastAPI `/api/identify` endpoint. |
| **ISSUE-02** | **W3C Battery Status API Incompatibility** | Medium | Partially Resolved | Blocked on Firefox & Safari due to privacy sandboxing. Action: Implemented graceful fallback displaying "Continuous AC Power" or "Unknown"; host CLI tool captures battery via `psutil`. |
| **ISSUE-03** | **Mobile OS Low-Level Diagnostic Access** | Medium | Planned / TBD | Android and iOS restrict low-level hardware inspection via browser. Action: Plan specialized Android companion app using native APIs or WebUSB ADB bridge for enterprise testing. |
| **ISSUE-04** | **Distributed Cloud PostgreSQL Deployment** | Low | Resolved Locally | SQLite is fully functional for local demonstration; PostgreSQL/Supabase connection string supported via environment variable (`DATABASE_URL`). Action: Document cloud provisioning in deployment guide. |
| **ISSUE-05** | **User Authentication & Authorization** | Medium | Role Mock in UI | Top-bar role dropdown allows instant role switching without password security. Action: Implement OAuth2 / JWT bearer token authentication prior to public production launch. |
| **ISSUE-06** | **Ultrasonic Smart Bin Hardware Integration** | Low | Planned / TBD | Smart bin IoT fill-level sensing is identified as future extension. Action: Prototype ESP32 microcontroller with ultrasonic sensor publishing over MQTT to backend. |

---
**Document Revision History:**
- Version 1.0 (October 2026): Initial formal SRS baseline compiled from repository inspection, source code analysis, and final-year BE project requirements.
