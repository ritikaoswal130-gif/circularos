"""
End-to-End Integration Verification Script
Tests FastAPI routes, Database ORM, Diagnostic Probes, and Circularity Logic
"""

import sys
import os
import io

def run_tests():
    print("==================================================")
    print("  Circular OS Backend & Diagnostic Foundation Test")
    print("==================================================")

    from fastapi.testclient import TestClient
    from backend.main import app
    from backend.database import init_db
    from backend.services.diagnostics_collector import run_system_diagnostics

    # 1. Initialize DB
    print("[1/6] Initializing Database Schema...")
    init_db()
    client = TestClient(app)

    # 2. Health check
    print("[2/6] Testing GET /api/health...")
    resp = client.get("/api/health")
    assert resp.status_code == 200, f"Health check failed: {resp.text}"
    print("      -> Health Check OK:", resp.json())

    # 3. Seed Database
    print("[3/6] Testing POST /api/seed...")
    resp = client.post("/api/seed")
    assert resp.status_code == 200, f"Seed failed: {resp.text}"
    print("      -> Database Seeded:", resp.json())

    # 4. Create Product with Assessment
    print("[4/6] Testing POST /api/products...")
    prod_payload = {
        "id": "DPP-TEST-1",
        "name": "Dell Latitude 7490",
        "category": "Laptop",
        "confidence": 94.5,
        "status": "Registered",
        "assessment": {
            "condition": "Good",
            "functional": "Fully functional",
            "repairability": "Repairable",
            "damage": [],
            "notes": "E2E automated test laptop"
        }
    }
    resp = client.post("/api/products", json=prod_payload)
    assert resp.status_code in [200, 201], f"Product creation failed: {resp.text}"
    created_prod = resp.json()
    print(f"      -> Created Passport: {created_prod['id']} (Recommendation: {created_prod['recommendation']['action']})")

    # 5. Device Diagnostic Collection & Submission
    print("[5/6] Testing Hardware Diagnostic Collector & POST /api/diagnostics...")
    diag_telemetry = run_system_diagnostics()
    assert "health_score" in diag_telemetry, "Diagnostics missing health score"
    print(f"      -> Probed Device: {diag_telemetry['device_type']} ({diag_telemetry['cpu_info'][:30]}) - Score: {diag_telemetry['health_score']}/100")

    diag_payload = {
        "product_id": created_prod["id"],
        "device_type": diag_telemetry["device_type"],
        "os_info": diag_telemetry["os_info"],
        "cpu_info": diag_telemetry["cpu_info"],
        "ram_total_gb": diag_telemetry["ram_total_gb"],
        "ram_used_gb": diag_telemetry["ram_used_gb"],
        "health_score": diag_telemetry["health_score"],
        "diagnostic_json": diag_telemetry,
        "summary_findings": diag_telemetry["findings"]
    }
    resp = client.post("/api/diagnostics", json=diag_payload)
    assert resp.status_code == 201, f"Diagnostic submission failed: {resp.text}"
    saved_diag = resp.json()
    print(f"      -> Attached Diagnostic ID: {saved_diag['id']}")

    # 6. Add Lifecycle Event & Check Analytics
    print("[6/6] Testing POST /api/lifecycle and GET /api/analytics...")
    evt_payload = {
        "product_id": created_prod["id"],
        "stage": "Collected",
        "detail": "Received at testing facility",
        "location": "QA Automation Hub"
    }
    resp = client.post("/api/lifecycle", json=evt_payload)
    assert resp.status_code == 201, f"Lifecycle event creation failed: {resp.text}"

    resp = client.get("/api/analytics")
    assert resp.status_code == 200, f"Analytics failed: {resp.text}"
    analytics = resp.json()
    print(f"      -> Analytics: Total={analytics['total_products']}, Repair Pathways={analytics['repair_pathways']}, Avg Health={analytics['average_health_score']}%")

    print("\n>>> ALL BACKEND, DATABASE, & DIAGNOSTIC TESTS PASSED SUCCESSFULLY! <<<\n")

if __name__ == "__main__":
    run_tests()
