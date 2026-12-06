import platform
import socket
import datetime
import os
import psutil
from typing import Dict, Any, List

def run_system_diagnostics() -> Dict[str, Any]:
    """
    Collects comprehensive hardware and OS diagnostic information from the host machine,
    calculates a health score, identifies anomalies, and generates recommendations.
    """
    timestamp = datetime.datetime.utcnow().isoformat() + "Z"
    findings: List[Dict[str, Any]] = []
    penalties = 0

    # 1. OS & Platform Information
    uname = platform.uname()
    os_info = {
        "system": uname.system,
        "node": uname.node,
        "release": uname.release,
        "version": uname.version,
        "machine": uname.machine,
        "processor": uname.processor or platform.processor(),
        "python_version": platform.python_version()
    }

    # 2. CPU Metrics
    cpu_count_logical = psutil.cpu_count(logical=True) or 1
    cpu_count_physical = psutil.cpu_count(logical=False) or 1
    cpu_freq = psutil.cpu_freq()
    cpu_percent = psutil.cpu_percent(interval=0.2)
    cpu_per_core = psutil.cpu_percent(percpu=True)
    
    cpu_info = {
        "name": uname.processor or f"{uname.system} {uname.machine} CPU",
        "physical_cores": cpu_count_physical,
        "logical_cores": cpu_count_logical,
        "current_frequency_mhz": round(cpu_freq.current, 2) if cpu_freq else None,
        "max_frequency_mhz": round(cpu_freq.max, 2) if cpu_freq and cpu_freq.max else None,
        "usage_percent": cpu_percent,
        "per_core_usage": cpu_per_core
    }

    if cpu_percent > 90:
        findings.append({
            "component": "CPU",
            "status": "WARN",
            "message": f"High CPU utilization ({cpu_percent}%). May indicate heavy background processing or throttling."
        })
        penalties += 10
    else:
        findings.append({
            "component": "CPU",
            "status": "PASS",
            "message": f"CPU operational with {cpu_count_logical} logical cores at {cpu_percent}% load."
        })

    # 3. RAM / Memory Metrics
    vmem = psutil.virtual_memory()
    total_ram_gb = round(vmem.total / (1024 ** 3), 2)
    used_ram_gb = round(vmem.used / (1024 ** 3), 2)
    available_ram_gb = round(vmem.available / (1024 ** 3), 2)
    ram_percent = vmem.percent

    memory_info = {
        "total_gb": total_ram_gb,
        "used_gb": used_ram_gb,
        "available_gb": available_ram_gb,
        "usage_percent": ram_percent
    }

    if ram_percent > 90:
        findings.append({
            "component": "Memory",
            "status": "WARN",
            "message": f"Memory nearly exhausted ({ram_percent}% used). Consider closing apps or RAM upgrade."
        })
        penalties += 15
    elif total_ram_gb < 4.0:
        findings.append({
            "component": "Memory",
            "status": "WARN",
            "message": f"Low RAM capacity ({total_ram_gb} GB). May restrict modern workloads."
        })
        penalties += 10
    else:
        findings.append({
            "component": "Memory",
            "status": "PASS",
            "message": f"{total_ram_gb} GB RAM available, {ram_percent}% in use."
        })

    # 4. Storage / Disk Drives
    disks: List[Dict[str, Any]] = []
    disk_warn = False
    for part in psutil.disk_partitions(all=False):
        try:
            usage = psutil.disk_usage(part.mountpoint)
            disk_total_gb = round(usage.total / (1024 ** 3), 2)
            disk_used_gb = round(usage.used / (1024 ** 3), 2)
            disk_free_gb = round(usage.free / (1024 ** 3), 2)
            
            disks.append({
                "device": part.device,
                "mountpoint": part.mountpoint,
                "fstype": part.fstype,
                "total_gb": disk_total_gb,
                "used_gb": disk_used_gb,
                "free_gb": disk_free_gb,
                "usage_percent": usage.percent
            })
            if usage.percent > 92:
                disk_warn = True
        except Exception:
            continue

    if disk_warn:
        findings.append({
            "component": "Storage",
            "status": "WARN",
            "message": "One or more disk partitions have critical low free space (>92% full)."
        })
        penalties += 15
    else:
        findings.append({
            "component": "Storage",
            "status": "PASS",
            "message": f"{len(disks)} partition(s) mounted with adequate free space."
        })

    # 5. Battery Metrics (Laptops)
    battery = psutil.sensors_battery()
    battery_info: Dict[str, Any] = {}
    if battery is not None:
        battery_info = {
            "percent": battery.percent,
            "power_plugged": battery.power_plugged,
            "secs_left": battery.secsleft if battery.secsleft != psutil.POWER_TIME_UNLIMITED and battery.secsleft != psutil.POWER_TIME_UNKNOWN else None,
            "is_laptop": True
        }
        if battery.percent < 15 and not battery.power_plugged:
            findings.append({
                "component": "Battery",
                "status": "WARN",
                "message": f"Battery critically low ({battery.percent}%) and discharging."
            })
            penalties += 10
        else:
            findings.append({
                "component": "Battery",
                "status": "PASS",
                "message": f"Battery charge at {battery.percent}% ({'Plugged in' if battery.power_plugged else 'On battery'})."
            })
    else:
        battery_info = {
            "is_laptop": False,
            "message": "No internal battery detected (Desktop / AC powered device)"
        }
        findings.append({
            "component": "Power Supply",
            "status": "PASS",
            "message": "Continuous AC power detected."
        })

    # 6. Network Interfaces
    net_if_addrs = psutil.net_if_addrs()
    interfaces: List[Dict[str, Any]] = []
    for iface_name, addrs in net_if_addrs.items():
        ip_list = [addr.address for addr in addrs if addr.family == socket.AF_INET]
        if ip_list:
            interfaces.append({
                "interface": iface_name,
                "ipv4": ip_list
            })

    network_info = {
        "hostname": socket.gethostname(),
        "active_interfaces": interfaces
    }
    findings.append({
        "component": "Network",
        "status": "PASS",
        "message": f"{len(interfaces)} active network interface(s) detected."
    })

    # 7. Overall Health Score (0 to 100)
    health_score = max(20, min(100, 100 - penalties))

    # Compile Complete Standardized Diagnostic Payload
    result = {
        "diagnostic_id": f"DIAG-{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}",
        "timestamp": timestamp,
        "device_type": "Laptop" if battery_info.get("is_laptop") else "Desktop PC",
        "os_info": f"{uname.system} {uname.release} ({uname.machine})",
        "cpu_info": cpu_info["name"],
        "ram_total_gb": total_ram_gb,
        "ram_used_gb": used_ram_gb,
        "health_score": health_score,
        "hardware_telemetry": {
            "os": os_info,
            "cpu": cpu_info,
            "memory": memory_info,
            "storage": disks,
            "battery": battery_info,
            "network": network_info
        },
        "findings": findings,
        "recommended_maintenance": (
            "No urgent hardware faults detected. Suitable for direct reuse or standard maintenance."
            if health_score >= 80 else
            "Moderate hardware stress or resource constraints detected. Inspection and optimization recommended."
            if health_score >= 50 else
            "Critical hardware degradation or resource exhaustion detected. Component replacement or recovery advised."
        )
    }

    return result
