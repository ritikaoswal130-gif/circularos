#!/usr/bin/env python3
"""
Circular OS — PC / Laptop Diagnostic Utility Prototype
======================================================
This standalone CLI utility collects hardware telemetry, benchmarks system health,
evaluates battery/storage wear, outputs structured JSON, and submits findings
to the Circular OS FastAPI backend.
"""

import sys
import os
import json
import argparse
import urllib.request
import urllib.error
from datetime import datetime

# Add parent directory to path so it can import backend services if available
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from backend.services.diagnostics_collector import run_system_diagnostics
except ImportError:
    # Direct standalone collector implementation if imported outside package
    import platform
    import socket
    import psutil

    def run_system_diagnostics():
        uname = platform.uname()
        cpu_count = psutil.cpu_count(logical=True) or 1
        cpu_percent = psutil.cpu_percent(interval=0.2)
        vmem = psutil.virtual_memory()
        total_ram = round(vmem.total / (1024 ** 3), 2)
        used_ram = round(vmem.used / (1024 ** 3), 2)
        battery = psutil.sensors_battery()
        
        findings = [
            {"component": "CPU", "status": "PASS", "message": f"{uname.processor or 'CPU'} ({cpu_count} cores) at {cpu_percent}% load"},
            {"component": "RAM", "status": "PASS", "message": f"{total_ram} GB total ({vmem.percent}% used)"}
        ]
        
        battery_data = {}
        if battery:
            battery_data = {"percent": battery.percent, "plugged": battery.power_plugged, "is_laptop": True}
            findings.append({"component": "Battery", "status": "PASS" if battery.percent > 20 else "WARN", "message": f"Battery at {battery.percent}%"})
        else:
            battery_data = {"is_laptop": False}
            findings.append({"component": "Power", "status": "PASS", "message": "AC power detected"})
            
        return {
            "diagnostic_id": f"DIAG-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "device_type": "Laptop" if battery else "Desktop PC",
            "os_info": f"{uname.system} {uname.release}",
            "cpu_info": uname.processor or "Generic CPU",
            "ram_total_gb": total_ram,
            "ram_used_gb": used_ram,
            "health_score": 95 if cpu_percent < 80 else 75,
            "findings": findings,
            "hardware_telemetry": {
                "os": dict(uname._asdict()),
                "cpu": {"cores": cpu_count, "usage_pct": cpu_percent},
                "memory": {"total_gb": total_ram, "used_gb": used_ram},
                "battery": battery_data
            },
            "recommended_maintenance": "Standard circular maintenance recommended."
        }


def print_banner():
    print("""
============================================================
       CIRCULAR OS — HARDWARE DIAGNOSTIC UTILITY
       Automated PC / Laptop Condition Telemetry
============================================================
    """)


def print_report(diag: dict):
    print(f"[*] Diagnostic ID : {diag.get('diagnostic_id')}")
    print(f"[*] Target Device : {diag.get('device_type')} ({diag.get('os_info')})")
    print(f"[*] CPU Specs     : {diag.get('cpu_info')}")
    print(f"[*] RAM Memory    : {diag.get('ram_total_gb')} GB total (Used: {diag.get('ram_used_gb')} GB)")
    print(f"[*] Health Score  : {diag.get('health_score')} / 100")
    print("\n--- Component Findings ---")
    for f in diag.get("findings", []):
        tag = f"[{f.get('status')}]"
        print(f"  {tag:<8} {f.get('component'):<12}: {f.get('message')}")
    print("\n--- Circularity Guidance ---")
    print(f"  {diag.get('recommended_maintenance')}\n")


def post_to_backend(backend_url: str, diag: dict, product_id: str = None, register_new: bool = False):
    """Submits the diagnostic results to Circular OS REST API."""
    backend_url = backend_url.rstrip("/")
    
    if register_new:
        print("[*] Registering new Digital Product Passport for this device...")
        device_name = f"{diag.get('device_type')} ({diag.get('cpu_info', 'Host')[:24]})"
        prod_payload = {
            "name": device_name,
            "category": "Laptop" if "Laptop" in diag.get("device_type", "") else "Small appliance",
            "confidence": 98.0,
            "status": "Assessed",
            "assessment": {
                "condition": "Excellent" if diag.get("health_score", 100) >= 85 else "Good",
                "functional": "Fully functional" if diag.get("health_score", 100) >= 70 else "Partially functional",
                "repairability": "Repairable",
                "damage": [],
                "notes": f"Auto-generated via Circular OS Hardware Diagnostic Utility. Score: {diag.get('health_score')}/100"
            }
        }
        
        req = urllib.request.Request(
            f"{backend_url}/api/products",
            data=json.dumps(prod_payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        try:
            with urllib.request.urlopen(req) as resp:
                prod_data = json.loads(resp.read().decode("utf-8"))
                product_id = prod_data.get("id")
                print(f"[+] Product registered successfully! Passport ID: {product_id}")
        except Exception as e:
            print(f"[-] Failed to register product passport: {e}")

    # Submit Diagnostic
    diag_payload = {
        "id": diag.get("diagnostic_id"),
        "product_id": product_id,
        "device_type": diag.get("device_type"),
        "os_info": diag.get("os_info"),
        "cpu_info": diag.get("cpu_info"),
        "ram_total_gb": diag.get("ram_total_gb"),
        "ram_used_gb": diag.get("ram_used_gb"),
        "health_score": diag.get("health_score", 100),
        "diagnostic_json": diag,
        "summary_findings": diag.get("findings", [])
    }

    req = urllib.request.Request(
        f"{backend_url}/api/diagnostics",
        data=json.dumps(diag_payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(req) as resp:
            saved_diag = json.loads(resp.read().decode("utf-8"))
            print(f"[+] Diagnostic record successfully saved to database! ID: {saved_diag.get('id')}")
            if product_id:
                print(f"[+] View Passport: {backend_url.replace(':8000', ':5173')}/passport/{product_id}")
    except Exception as e:
        print(f"[-] Failed to submit diagnostic to backend: {e}")


def main():
    parser = argparse.ArgumentParser(description="Circular OS PC/Laptop Diagnostic Utility")
    parser.add_argument("--backend-url", default="http://localhost:8000", help="FastAPI backend URL")
    parser.add_argument("--product-id", default=None, help="Attach diagnostic to existing Product Passport ID")
    parser.add_argument("--register", action="store_true", help="Auto-register a new Product Passport from this diagnostic")
    parser.add_argument("--json-out", default=None, help="Export diagnostic results to a JSON file")
    parser.add_argument("--no-submit", action="store_true", help="Run local diagnostic only without network submission")
    args = parser.parse_args()

    print_banner()
    print("[*] Running comprehensive hardware and OS diagnostic probes...")
    diag = run_system_diagnostics()
    print_report(diag)

    if args.json_out:
        with open(args.json_out, "w") as f:
            json.dump(diag, f, indent=2)
        print(f"[+] Diagnostic JSON exported to {args.json_out}")

    if not args.no_submit:
        post_to_backend(args.backend_url, diag, product_id=args.product_id, register_new=args.register)


if __name__ == "__main__":
    main()
