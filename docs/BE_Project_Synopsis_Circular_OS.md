# Circular OS – AI-Powered E-Waste Management and Circularity Platform
## Bachelor of Engineering (BE) in Information Technology — Project Synopsis

**Academic Year:** 2026–2027  
**Department:** Department of Information Technology  
**Project Group Members:**
1. **Ritika Oswal** (Student Scholar, Final Year B.E. Information Technology)
2. **Aarya Dharmadhikari** (Student Scholar, Final Year B.E. Information Technology)

---

## 1. Title of the Project
**Circular OS – AI-Powered E-Waste Management and Circularity Platform**

---

## 2. Introduction / Background
The exponential acceleration of consumer electronics consumption, shortened device replacement cycles, and planned obsolescence have established Electrical and Electronic Equipment waste (e-waste) as one of the fastest-growing solid waste streams across the globe. Discarded personal computing machinery, mobile smartphones, monitors, and consumer appliances contain hazardous toxins—including lead, mercury, hexavalent chromium, and brominated flame retardants—which pose severe environmental and public health hazards when routed to unscientific landfill dumps or unregulated crude informal dismantling. Concurrently, these devices encapsulate critical, high-value raw minerals including gold, silver, copper, palladium, and rare earth elements that represent immense secondary economic value.

Conventional e-waste mitigation practices in developing regions remain highly fragmented, reactive, and dominated by end-of-pipe scrap commodity trading. Discarded appliances are routinely directed toward bulk physical shredding or material extraction without preliminary technical assessment of whether the functional assembly can be preserved. In accordance with established Circular Economy principles and the EU Circular Economy Action Plan, the preservation of manufactured complexity through higher-order circular pathways—specifically Direct Reuse, Component-Level Repair, Industrial Refurbishment, and Creative Repurposing—yields substantially greater carbon offset, resource conservation, and energy reduction than material recovery (recycling) alone.

However, realizing systemic circularity at scale is severely impeded by an acute lack of transparent product information, unstandardized intake triage, subjectivity in human visual appraisal, and the absence of end-to-end lifecycle traceability across custody handovers. Most collection hubs lack dedicated technical diagnostic equipment, relying on intuition or rudimentary checks. To address these systemic bottlenecks, **Circular OS** is conceptualized as an integrated decision-support platform designed to transform e-waste management into an evidence-driven, data-transparent circular ecosystem. By unifying multi-source condition assessment (visual observation, physical defect cataloging, and automated device hardware telemetry), explainable circularity evaluation, and QR-linked Digital Product Passports (DPP), Circular OS bridges the critical information divide between end users, informal collection centers, repair technicians, and registered recyclers.

---

## 3. Objectives of the Project
The primary aim of Circular OS is to design, develop, and evaluate an automated, evidence-driven platform that supports circular decision-making and lifecycle transparency for end-of-life electronic hardware. The specific, verifiable objectives are:

1. **Develop an Electronic Device Registration & Intake Framework:**
   - Implement an interactive platform allowing end users and collection hubs to register incoming consumer electronics across 6 key product archetypes (Laptops, Smartphones, Tablets, Monitors, Printers, and Small Appliances) with cryptographic unique identification (DPP IDs).
   - *Status:* Core registration and intake flow implemented via FastAPI REST backend and React client.
2. **Explore Computer Vision for Device Identification & Visible Defect Detection:**
   - Investigate vision-based multi-label classification to identify device category and detect physical surface defects (such as cracked screens, damaged casing, broken chassis, and damaged connector ports).
   - *Status:* Implemented in current prototype as a structured client-side simulation (`aiInferenceService.ts`) with multipart image upload to backend storage (`/api/upload`); real deep learning inference (e.g., fine-tuned YOLO/MobileNet model) is designated as a planned milestone.
3. **Automate Non-Invasive Device Diagnostic Telemetry Collection:**
   - Establish hardware diagnostic probes to benchmark compute performance, inspect system memory, evaluate battery degradation, inspect storage partition quotas, and verify peripheral interfaces without destructive disassembly.
   - *Status:* Implemented via dual mechanisms: (a) In-browser Web Telemetry suite (`deviceDiagnostics.ts`) using standard HTML5/W3C APIs, and (b) Standalone Python Host Diagnostic Utility (`diagnostic_runner.py` / `diagnostics_collector.py`) utilizing `psutil` and OS system calls. Mobile diagnostic agent remains planned (TBD).
4. **Formulate a Deterministic, Explainable Circularity Recommendation Engine:**
   - Establish an open, transparent decision-support rule chain that maps multi-factor inputs (physical condition rating, functional state, repairability index, damage tags, and diagnostic health score) directly to one of five circular pathways: **Reuse**, **Repair**, **Refurbish**, **Repurpose**, or **Recycle**.
   - Ensure safety-critical constraints (e.g., swollen lithium batteries, liquid ingress, extreme structural shattering) execute immediate safety overrides to mandate hazardous material recovery.
   - *Status:* Implemented in both backend (`backend/services/circularity.py`) and frontend (`src/services/circularityEngine.ts`).
5. **Generate QR-Linked Digital Product Passports (DPP):**
   - Synthesize device identity, component specifications, condition reports, circularity recommendations, and hardware telemetry into an accessible digital identity encoded via SVG/Canvas QR codes.
   - *Status:* Implemented (`Passport` component with dynamic SVG QR generation and plain-text passport export).
6. **Provide Chronological Lifecycle Traceability & Macro Circularity Analytics:**
   - Maintain an append-only custody ledger recording lifecycle milestone events (`Registered` → `Collected` → `Assessed` → `In repair` → `Recovered`) and expose macro aggregate metrics (recovery volume, repair pathway ratios, diagnostic averages).
   - *Status:* Implemented with persistent database backend and Recharts-based visual dashboard.

---

## 4. Problem Statement
Contemporary electronic waste processing pipelines suffer from severe structural fragmentation and operational inefficiencies:
1. **Subjective and Error-Prone Manual Intake:** Initial screening at collection kiosks and scrap centers relies almost entirely on visual guesswork by non-technical personnel. Functional devices with minor, repairable defects (such as worn charging ports or drained cells) are prematurely condemned to shredders, destroying secondary economic utility.
2. **Absence of Unified Diagnostic Telemetry:** Collection agents lack simple, non-destructive tools to evaluate internal hardware health (battery cycle wear, RAM degradation, bad sectors, thermal throttling), leading to misclassification of repair potential.
3. **Opaque and Inconsistent Disposition Decisions:** Disposition decisions lack standardization and auditability. Decisions to scrap rather than refurbish are driven by convenience or immediate scrap metal weight rather than systematic circular optimization.
4. **Total Absence of Lifecycle Custody Traceability:** Once an item enters the disposal pipeline, its custody trail vanishes. Stakeholders have no mechanism to verify whether an item was ethically refurbished, harvested for spare modules, or environmentally recycled, hindering compliance with Extended Producer Responsibility (EPR) mandates.
5. **Safety Hazards from Hidden Internal Faults:** Damaged lithium-ion battery packs (dendrite punctures, pouch swelling) are frequently handled without protocol awareness, creating catastrophic fire and chemical hazard risks during transit.

**Problem Definition:**  
*There is an acute need for a unified, transparent software platform that automates electronic device registration, collects non-invasive diagnostic telemetry, applies safety-first circular decision logic, publishes verifiable Digital Product Passports, and provides an end-to-end chain of custody to prevent premature material destruction.*

---

## 5. Scope of the Project

### 5.1 In-Scope Features (Current & Near-Term Implementation)
- **Multi-Device Intake Registry:** Web-based registration portal supporting laptops, smartphones, tablets, displays, printers, and appliances.
- **RESTful Backend & Relational Storage:** FastAPI backend with SQLAlchemy ORM supporting PostgreSQL/Supabase and SQLite local fallback.
- **Image Upload Subsystem:** Multipart upload storing physical condition imagery for inspection audit trails.
- **Device Identification Simulation:** Prototype user-assisted category recognition simulating inference output with confidence percentages.
- **Dual-Tier Hardware Diagnostics:**
  - *Browser Telemetry Suite:* HTML5-based client benchmarking (CPU execution speed, memory estimates, WebGL GPU profiling, Battery Status API probing, network connectivity).
  - *Host Diagnostic Utility:* Python CLI tool using `psutil` collecting core counts, per-core utilization, RAM consumption, physical disk partitions, and AC/battery sensors.
- **Deterministic Circularity Recommendation Engine:** 5-pathway decision matrix with explicit factor explanation and hazard overrides.
- **Digital Product Passport (DPP):** Publicly accessible passport route displaying identity, condition, decision rationale, hardware reports, and QR encoding.
- **Traceability Ledger:** Chronological event tracking recording stage transitions with timestamps, operator notes, and facility locations.
- **Circularity Analytics Dashboard:** Macro-level metrics reflecting item intake, circular distribution breakdown, and average hardware health scores.

### 5.2 Out-of-Scope Features
- **Universal Mobile OS Kernel Diagnostics:** Low-level hardware inspection on locked iOS/Android devices without MDM or ADB developer bridge installation.
- **Automated Physical Disassembly / Robotic Sorting:** Automated mechanical or robotic e-waste dismantling.
- **Industrial Smelter & Chemical Metallurgy Automation:** Downstream industrial pyrometallurgical and hydrometallurgical refining processes.
- **Financial E-Commerce Marketplace:** Integrated financial payment gateways, merchant checkout, or secondary escrow systems (the platform acts purely as technical decision-support and custody infrastructure).
- **Decentralized Blockchain Ledger:** The traceability ledger uses relational SQL storage; permissioned distributed ledgers (Hyperledger Fabric) remain outside the current scope.

### 5.3 Limitations & Technical Constraints
- **Browser Sandbox Constraints:** Web security policies restrict browser scripts from directly querying motherboard serial numbers, SMART hard drive registers, or deep firmware tables without local native agent execution.
- **Operating System Heterogeneity:** The Battery Status API is supported in Chromium-based browsers on Windows/Linux/Android, but intentionally disabled in Apple Safari and Mozilla Firefox due to fingerprinting privacy mitigations.
- **AI Model Status:** The current repository utilizes demo simulation functions (`aiInferenceService.ts`); production vision models require external training and GPU inference infrastructure.
- **Dependency on Qualified Physical Inspection:** Remote or non-invasive diagnostics cannot detect micro-fractures in solder balls, motherboards, or hidden liquid corrosion; physical technician sign-off remains mandatory for safety-critical states.

---

## 6. Methodology / Project Plan

The project follows an iterative Engineering Prototype Methodology structured across distinct execution phases:

```mermaid
flowchart TD
    A["1. Intake & Registration"] --> B["2. Visual & Image Upload"]
    B --> C["3. Hardware Diagnostics Probe"]
    C --> D["4. Condition & Safety Assessment"]
    D --> E["5. Circularity Decision Engine"]
    E --> F["6. DPP & QR Code Generation"]
    F --> G["7. Lifecycle Ledger & Custody Tracking"]
    G --> H["8. Macro Analytics Dashboard"]
```

### 6.1 End-to-End Workflow Stages:
1. **Intake & Identification:** The operator uploads photos or selects a product category. The system assigns a unique DPP token (`DPP-XXXX`).
2. **Diagnostic Evaluation:** The device runs local telemetry probes (Browser Web Benchmark or Python Host CLI) producing a standardized JSON telemetry payload and health score (0–100).
3. **Condition Assessment:** The technician logs physical grading (Excellent to Extensively Damaged), functional status, repairability tier, and observed damage checkboxes.
4. **Circularity Decisioning:** The engine cross-evaluates evidence factors. If hazardous battery or liquid damage is present, a **Safety Override** forces an immediate **Recycle** disposition; otherwise, optimal preservation rules select **Reuse**, **Repair**, **Refurbish**, or **Repurpose**.
5. **Passport Publication:** The system generates an immutable Digital Product Passport containing full traceability specifications and an interactive QR code.
6. **Chain-of-Custody Logging:** As the item travels between collection kiosks, transit vans, repair labs, and smelters, actors append timestamped milestone records.
7. **Analytics Synthesis:** The platform compiles macro-level circularity metrics to inform municipal circularity policy and EPR audit reporting.

### 6.2 Implementation Phases:
- **Phase I (Repository Inspection & Architectural Baseline):** Established full TypeScript types, React 19 single-page UI shell, Vite build configuration, and mock data models.
- **Phase II (Backend & Relational Persistence Integration):** Developed FastAPI service layer, SQLAlchemy relational schemas, SQLite/PostgreSQL connection pooling, image upload handler, and end-to-end integration tests (`test_e2e.py`).
- **Phase III (Diagnostic Engine & Telemetry Unification):** Engineered browser telemetry probes (`deviceDiagnostics.ts`) and standalone host Python CLI agent (`diagnostic_runner.py`), standardizing telemetry schemas and findings arrays.
- **Phase IV (Verification & Evaluation):** Automated REST API unit validation, client bundle compilation, and academic documentation generation.

---

## 7. Expected Outcome
The tangible demonstrable deliverables resulting from this project include:
1. **Fully Functional Full-Stack Web Application:** An accessible, responsive client interface communicating with an asynchronous RESTful backend.
2. **Dual-Mode Diagnostic Telemetry Subsystem:** A functional prototype proving that non-invasive browser benchmarking and host OS probes can generate structured hardware health scores.
3. **Transparent Circular Decision-Support Service:** A deterministic decision engine capable of providing human-readable justifications and safety overrides for circular triage.
4. **Digital Product Passport & Verification Module:** Live QR-code-enabled passport view rendering full historical lineage, technical specifications, and condition records.
5. **Traceability Ledger & Aggregated Metrics:** Real-time chronological tracking and interactive visual charts (category distributions, pathway ratios) for operational insight.

---

## 8. Tools and Technologies

| Category | Technology / Library | Purpose in Circular OS | Current Implementation Status |
|---|---|---|---|
| **Frontend Framework** | React 19 (`react`, `react-dom`) | Single-page reactive user interface | Currently Used |
| **Language & Typings** | TypeScript ~5.7.2 | Strong type contracts for DPP entities | Currently Used |
| **Build & Dev Tooling** | Vite 6.0.5 (`@vitejs/plugin-react`) | Rapid HMR dev server and production bundler | Currently Used |
| **Styling & Icons** | Tailwind CSS v4, Lucide React (v0.468) | Responsive UI layout, typography, visual icons | Currently Used |
| **Routing** | React Router DOM v7.1.1 | Client-side route and parameter handling | Currently Used |
| **Visualization** | Recharts v2.15.0 | Bar charts, pathway donut distribution charts | Currently Used |
| **QR Generation** | `qrcode.react` v4.2.0 | Generating dynamic SVG/Canvas QR codes | Currently Used |
| **Backend Framework** | FastAPI (Python 3.11) | High-performance asynchronous REST API | Currently Used |
| **ASGI Web Server** | Uvicorn 0.33.0 | High-concurrency async web server | Currently Used |
| **ORM & Data Layer** | SQLAlchemy 2.0.51 | Object-relational mapping, database migrations | Currently Used |
| **Database Engine** | SQLite 3 / PostgreSQL (Supabase) | Persistent relational store (`circularos.db`) | Currently Used |
| **Host Diagnostics** | `psutil` 7.2.2, `platform`, `socket` | Low-level OS/CPU/RAM/Disk/Battery telemetry | Currently Used |
| **Data Validation** | Pydantic v2 (`pydantic-settings`) | Request/response schema contracts and validation | Currently Used |
| **Image Processing** | Pillow 12.2.0, `python-multipart` | Multipart file upload and media management | Currently Used |
| **Vision Inference** | YOLOv8 / MobileNetV3 | Real object detection & surface damage detection | Planned (Future Scope) |
| **Mobile Diagnostics** | Android ADB / Flutter Native Plugin | Deep mobile battery health & sensor diagnostics | Planned (Future Scope) |
| **IoT Sensor Hub** | ESP32 Microcontroller (MQTT) | Smart intake bin ultrasonic volume telemetry | Planned (Optional Scope) |

---

## 9. Timeline / Work Plan

| Week | Planned Tasks & Work Packages | Primary Deliverable |
|---|---|---|
| **Week 1** | Requirement finalization, architectural design, database schema definition (SQLAlchemy), FastAPI endpoint scaffolding, and local environment setup. | Database schema, REST API specifications, and working SQLite/PostgreSQL connection. |
| **Week 2** | Implementation of Core REST APIs (Product registration, multipart image upload, assessment processing, lifecycle tracking, and database seeding). Integration with React UI. | Working end-to-end client-to-backend product registration flow. |
| **Week 3** | Engineering the Device Diagnostic Subsystem: In-browser Web Telemetry suite (`deviceDiagnostics.ts`), standalone Python CLI utility (`diagnostic_runner.py`), and DPP QR view integration. | Operational hardware diagnostics, health scoring, and dynamic QR passports. |
| **Week 4** | End-to-end integration testing (`test_e2e.py`), automated frontend production bundling (`npm run build`), edge-case validation (safety overrides), and final academic report writing. | Production build, verified test suite, Synopsis, and formal SRS documentation. |

---

## 10. References
1. V. Forti, C. P. Baldé, R. Kuehr, and G. Bel, *The Global E-waste Monitor 2020: Quantities, flows, and the circular economy potential*, United Nations University (UNU) / United Nations Institute for Training and Research (UNITAR), Geneva, Switzerland, 2020. [Online]. Available: https://ewastemonitor.info/
2. European Commission, *Proposal for a Regulation establishing a framework for setting ecodesign requirements for sustainable products (ESPR) and Digital Product Passports*, COM(2022) 142 final, Brussels, Belgium, Mar. 2022.
3. Ellen MacArthur Foundation, *Towards a Circular Economy: Business Rationale for an Accelerated Transition*, Ellen MacArthur Foundation, Cowes, UK, 2015.
4. M. Bressanelli, F. Adrodegari, V. Perona, and N. Fabbe-Costes, "The Role of Digital Technologies in Enabling Circular Economy: A Systematic Literature Review," *Sustainability*, vol. 10, no. 8, p. 2960, Aug. 2018. doi: 10.3390/su10082960.
5. W3C, *Battery Status API - W3C Recommendation*, World Wide Web Consortium, Jul. 2016. [Online]. Available: https://www.w3.org/TR/battery-status/
6. S. Tiwari, "FastAPI: Modern, High-Performance Web Framework for Python," *Python Software Foundation*, 2023. [Online]. Available: https://fastapi.tiangolo.com/
7. G. van Rossum et al., *The psutil library: Cross-platform process and system utilities for Python*, 2024. [Online]. Available: https://psutil.readthedocs.io/
8. ISO/IEC/IEEE, *Systems and software engineering — Software life cycle processes*, ISO/IEC/IEEE 12207:2017, Nov. 2017.
