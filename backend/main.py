import os
import random
import uuid
import datetime
import shutil
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.config import settings
from backend.database import get_db, init_db
from backend.models import ProductModel, AssessmentModel, DiagnosticModel, LifecycleEventModel
from backend.schemas import (
    ProductCreate, ProductResponse, ProductUpdate,
    AssessmentCreate, AssessmentResponse, RecommendationResponse,
    DiagnosticCreate, DiagnosticResponse,
    LifecycleEventCreate, LifecycleEventResponse,
    UploadResponse, AnalyticsResponse
)
from backend.services.circularity import calculate_recommendation
from backend.services.diagnostics_collector import run_system_diagnostics

# Initialize Database Schema
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="REST API for Circular OS: Product Passports, Assessments, Device Diagnostics, and Lifecycle Tracking"
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded media files
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")


# --- Helper Functions ---
def uid(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:6].upper()}"

def format_product_response(product: ProductModel) -> dict:
    latest_assessment = product.assessments[0] if product.assessments else None
    
    if latest_assessment:
        assessment_data = {
            "condition": latest_assessment.condition,
            "functional": latest_assessment.functional,
            "repairability": latest_assessment.repairability,
            "damage": latest_assessment.damage or [],
            "notes": latest_assessment.notes or ""
        }
        rec_data = {
            "action": latest_assessment.rec_action,
            "reason": latest_assessment.rec_reason,
            "factors": latest_assessment.rec_factors or [],
            "isSafetyOverride": latest_assessment.is_safety_override
        }
    else:
        assessment_data = {
            "condition": "Fair",
            "functional": "Partially functional",
            "repairability": "Possibly repairable",
            "damage": [],
            "notes": ""
        }
        rec_data = calculate_recommendation(
            assessment_data["condition"],
            assessment_data["functional"],
            assessment_data["repairability"],
            assessment_data["damage"]
        )

    events_data = [
        {
            "id": ev.id,
            "product_id": ev.product_id,
            "stage": ev.stage,
            "detail": ev.detail,
            "location": ev.location,
            "at": ev.recorded_at.isoformat() if ev.recorded_at else datetime.datetime.utcnow().isoformat()
        }
        for ev in product.lifecycle_events
    ]

    diagnostics_data = [
        {
            "id": diag.id,
            "product_id": diag.product_id,
            "device_type": diag.device_type,
            "os_info": diag.os_info,
            "cpu_info": diag.cpu_info,
            "ram_total_gb": diag.ram_total_gb,
            "ram_used_gb": diag.ram_used_gb,
            "storage_info": diag.storage_info or {},
            "battery_info": diag.battery_info or {},
            "display_info": diag.display_info or {},
            "network_info": diag.network_info or {},
            "health_score": diag.health_score,
            "diagnostic_json": diag.diagnostic_json or {},
            "summary_findings": diag.summary_findings or [],
            "created_at": diag.created_at.isoformat() if diag.created_at else datetime.datetime.utcnow().isoformat()
        }
        for diag in product.diagnostics
    ]

    return {
        "id": product.id,
        "name": product.name,
        "category": product.category,
        "confidence": product.confidence,
        "image": product.image_url,
        "status": product.status,
        "createdAt": product.created_at.isoformat() if product.created_at else datetime.datetime.utcnow().isoformat(),
        "assessment": assessment_data,
        "recommendation": rec_data,
        "events": events_data,
        "diagnostics": diagnostics_data
    }


# =====================================================================
# API ENDPOINTS
# =====================================================================

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    """Health check endpoint to verify backend and DB status."""
    try:
        count = db.query(ProductModel).count()
        return {
            "status": "online",
            "database": "connected",
            "product_count": count,
            "timestamp": datetime.datetime.utcnow().isoformat()
        }
    except Exception as e:
        return {
            "status": "degraded",
            "database": f"error: {str(e)}",
            "timestamp": datetime.datetime.utcnow().isoformat()
        }


# --- Image Upload ---
@app.post("/api/upload", response_model=UploadResponse)
async def upload_image(file: UploadFile = File(...)):
    """Upload product or component images to backend storage."""
    file_ext = os.path.splitext(file.filename)[1] or ".jpg"
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    target_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    with open(target_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(target_path)
    # Return URL accessible by frontend
    file_url = f"/uploads/{unique_filename}"

    return {
        "filename": unique_filename,
        "url": file_url,
        "size": file_size,
        "content_type": file.content_type or "image/jpeg"
    }


# --- Product Registration & Management ---
@app.get("/api/products")
def get_products(
    category: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve all product passports with their assessments, recommendations, and lifecycle events."""
    query = db.query(ProductModel).order_by(ProductModel.created_at.desc())
    if category:
        query = query.filter(ProductModel.category == category)
    if status:
        query = query.filter(ProductModel.status == status)

    products = query.all()
    return [format_product_response(p) for p in products]


@app.get("/api/products/{product_id}")
def get_product_by_id(product_id: str, db: Session = Depends(get_db)):
    """Retrieve a single product passport by DPP ID."""
    product = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    return format_product_response(product)


@app.post("/api/products", status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    """Register a new product passport, calculate recommendation, and create initial lifecycle event."""
    product_id = payload.id if payload.id else f"DPP-{random.randint(1000, 9999)}"
    
    # Check if ID already exists
    existing = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if existing:
        product_id = f"DPP-{random.randint(1000, 9999)}"

    # 1. Create Product
    product = ProductModel(
        id=product_id,
        name=payload.name,
        category=payload.category,
        confidence=payload.confidence,
        image_url=payload.image,
        status=payload.status or "Registered",
        created_at=datetime.datetime.utcnow()
    )
    db.add(product)

    # 2. Create Assessment if provided
    assessment_in = payload.assessment
    if assessment_in:
        rec = calculate_recommendation(
            condition=assessment_in.condition,
            functional=assessment_in.functional,
            repairability=assessment_in.repairability,
            damage=assessment_in.damage
        )

        assessment = AssessmentModel(
            id=uid("ASM"),
            product_id=product.id,
            condition=assessment_in.condition,
            functional=assessment_in.functional,
            repairability=assessment_in.repairability,
            damage=assessment_in.damage,
            notes=assessment_in.notes or "",
            rec_action=rec["action"],
            rec_reason=rec["reason"],
            rec_factors=rec["factors"],
            is_safety_override=rec["isSafetyOverride"],
            created_at=datetime.datetime.utcnow()
        )
        db.add(assessment)

    # 3. Create initial Lifecycle event
    event = LifecycleEventModel(
        id=uid("EVT"),
        product_id=product.id,
        stage="Registered",
        detail="Digital Product Passport created & registered in Circular OS",
        location="Individual submission",
        recorded_at=datetime.datetime.utcnow()
    )
    db.add(event)

    db.commit()
    db.refresh(product)
    return format_product_response(product)


@app.put("/api/products/{product_id}")
def update_product(product_id: str, payload: ProductUpdate, db: Session = Depends(get_db)):
    """Update product details or lifecycle status."""
    product = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")

    if payload.name is not None:
        product.name = payload.name
    if payload.category is not None:
        product.category = payload.category
    if payload.status is not None and payload.status != product.status:
        product.status = payload.status
        # Automatically record status change event
        event = LifecycleEventModel(
            id=uid("EVT"),
            product_id=product.id,
            stage=payload.status,
            detail=f"Status transitioned to {payload.status}",
            location="Operations Hub",
            recorded_at=datetime.datetime.utcnow()
        )
        db.add(event)

    db.commit()
    db.refresh(product)
    return format_product_response(product)


@app.delete("/api/products/{product_id}")
def delete_product(product_id: str, db: Session = Depends(get_db)):
    """Delete a product passport and its associated records."""
    product = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
    db.delete(product)
    db.commit()
    return {"message": f"Product {product_id} deleted successfully"}


# --- Assessments API ---
@app.post("/api/assessments")
def submit_assessment(payload: AssessmentCreate, db: Session = Depends(get_db)):
    """Submit condition assessment, calculate circularity recommendation, and attach to product."""
    if not payload.product_id:
        raise HTTPException(status_code=400, detail="product_id is required for assessment submission")

    product = db.query(ProductModel).filter(ProductModel.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {payload.product_id} not found")

    rec = calculate_recommendation(
        condition=payload.condition,
        functional=payload.functional,
        repairability=payload.repairability,
        damage=payload.damage
    )

    assessment = AssessmentModel(
        id=uid("ASM"),
        product_id=product.id,
        condition=payload.condition,
        functional=payload.functional,
        repairability=payload.repairability,
        damage=payload.damage,
        notes=payload.notes or "",
        rec_action=rec["action"],
        rec_reason=rec["reason"],
        rec_factors=rec["factors"],
        is_safety_override=rec["isSafetyOverride"],
        created_at=datetime.datetime.utcnow()
    )
    db.add(assessment)

    # Add lifecycle event for assessment
    event = LifecycleEventModel(
        id=uid("EVT"),
        product_id=product.id,
        stage="Assessed",
        detail=f"Assessment complete. Recommended action: {rec['action']}",
        location="Assessment workstation",
        recorded_at=datetime.datetime.utcnow()
    )
    db.add(event)
    product.status = "Assessed"

    db.commit()
    db.refresh(product)
    return format_product_response(product)


@app.get("/api/assessments/{product_id}")
def get_assessments_by_product(product_id: str, db: Session = Depends(get_db)):
    """Get all assessments for a specific product."""
    assessments = db.query(AssessmentModel).filter(AssessmentModel.product_id == product_id).order_by(AssessmentModel.created_at.desc()).all()
    return [
        {
            "id": a.id,
            "product_id": a.product_id,
            "condition": a.condition,
            "functional": a.functional,
            "repairability": a.repairability,
            "damage": a.damage,
            "notes": a.notes,
            "rec_action": a.rec_action,
            "rec_reason": a.rec_reason,
            "rec_factors": a.rec_factors,
            "is_safety_override": a.is_safety_override,
            "created_at": a.created_at.isoformat()
        }
        for a in assessments
    ]


# --- Diagnostics API ---
@app.post("/api/diagnostics/run-local")
def run_local_diagnostic():
    """Trigger real-time local hardware and OS telemetry collection on the host machine."""
    try:
        diagnostic_data = run_system_diagnostics()
        return diagnostic_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Diagnostic runner error: {str(e)}")


@app.post("/api/diagnostics", status_code=status.HTTP_201_CREATED)
def submit_diagnostic(payload: DiagnosticCreate, db: Session = Depends(get_db)):
    """Save diagnostic results into the database and optionally link to a Product Passport."""
    diag_id = payload.id if payload.id else uid("DIAG")

    if payload.product_id:
        product = db.query(ProductModel).filter(ProductModel.id == payload.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {payload.product_id} not found")

    diagnostic = DiagnosticModel(
        id=diag_id,
        product_id=payload.product_id,
        device_type=payload.device_type or "PC / Laptop",
        os_info=payload.os_info,
        cpu_info=payload.cpu_info,
        ram_total_gb=payload.ram_total_gb,
        ram_used_gb=payload.ram_used_gb,
        storage_info=payload.storage_info or {},
        battery_info=payload.battery_info or {},
        display_info=payload.display_info or {},
        network_info=payload.network_info or {},
        health_score=payload.health_score,
        diagnostic_json=payload.diagnostic_json or {},
        summary_findings=payload.summary_findings or [],
        created_at=datetime.datetime.utcnow()
    )
    db.add(diagnostic)

    # If linked to product, log a lifecycle event
    if payload.product_id:
        event = LifecycleEventModel(
            id=uid("EVT"),
            product_id=payload.product_id,
            stage="Assessed",
            detail=f"Hardware diagnostic completed. Health Score: {payload.health_score}/100",
            location="Diagnostics lab",
            recorded_at=datetime.datetime.utcnow()
        )
        db.add(event)

    db.commit()
    db.refresh(diagnostic)

    return {
        "id": diagnostic.id,
        "product_id": diagnostic.product_id,
        "device_type": diagnostic.device_type,
        "os_info": diagnostic.os_info,
        "cpu_info": diagnostic.cpu_info,
        "ram_total_gb": diagnostic.ram_total_gb,
        "ram_used_gb": diagnostic.ram_used_gb,
        "storage_info": diagnostic.storage_info,
        "battery_info": diagnostic.battery_info,
        "display_info": diagnostic.display_info,
        "network_info": diagnostic.network_info,
        "health_score": diagnostic.health_score,
        "diagnostic_json": diagnostic.diagnostic_json,
        "summary_findings": diagnostic.summary_findings,
        "created_at": diagnostic.created_at.isoformat()
    }


@app.get("/api/diagnostics/{diagnostic_id}")
def get_diagnostic_by_id(diagnostic_id: str, db: Session = Depends(get_db)):
    """Get a specific diagnostic report."""
    diag = db.query(DiagnosticModel).filter(DiagnosticModel.id == diagnostic_id).first()
    if not diag:
        raise HTTPException(status_code=404, detail=f"Diagnostic report {diagnostic_id} not found")
    return {
        "id": diag.id,
        "product_id": diag.product_id,
        "device_type": diag.device_type,
        "os_info": diag.os_info,
        "cpu_info": diag.cpu_info,
        "ram_total_gb": diag.ram_total_gb,
        "ram_used_gb": diag.ram_used_gb,
        "storage_info": diag.storage_info,
        "battery_info": diag.battery_info,
        "display_info": diag.display_info,
        "network_info": diag.network_info,
        "health_score": diag.health_score,
        "diagnostic_json": diag.diagnostic_json,
        "summary_findings": diag.summary_findings,
        "created_at": diag.created_at.isoformat()
    }


@app.get("/api/products/{product_id}/diagnostics")
def get_diagnostics_for_product(product_id: str, db: Session = Depends(get_db)):
    """Get all diagnostic records linked to a specific product passport."""
    diags = db.query(DiagnosticModel).filter(DiagnosticModel.product_id == product_id).order_by(DiagnosticModel.created_at.desc()).all()
    return [
        {
            "id": d.id,
            "product_id": d.product_id,
            "device_type": d.device_type,
            "os_info": d.os_info,
            "cpu_info": d.cpu_info,
            "ram_total_gb": d.ram_total_gb,
            "ram_used_gb": d.ram_used_gb,
            "storage_info": d.storage_info,
            "battery_info": d.battery_info,
            "display_info": d.display_info,
            "network_info": d.network_info,
            "health_score": d.health_score,
            "diagnostic_json": d.diagnostic_json,
            "summary_findings": d.summary_findings,
            "created_at": d.created_at.isoformat()
        }
        for d in diags
    ]


# --- Lifecycle Events API ---
@app.post("/api/lifecycle", status_code=status.HTTP_201_CREATED)
def add_lifecycle_event(payload: LifecycleEventCreate, db: Session = Depends(get_db)):
    """Add a new lifecycle event to a product and update product status accordingly."""
    product = db.query(ProductModel).filter(ProductModel.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {payload.product_id} not found")

    event_id = payload.id if payload.id else uid("EVT")
    event = LifecycleEventModel(
        id=event_id,
        product_id=product.id,
        stage=payload.stage,
        detail=payload.detail,
        location=payload.location,
        recorded_at=payload.at or datetime.datetime.utcnow()
    )
    db.add(event)

    # Sync product lifecycle status
    product.status = payload.stage

    db.commit()
    db.refresh(product)
    return format_product_response(product)


@app.get("/api/lifecycle")
def get_all_lifecycle_events(db: Session = Depends(get_db)):
    """Retrieve full chronological traceability ledger across all products."""
    events = (
        db.query(LifecycleEventModel, ProductModel.name)
        .join(ProductModel, LifecycleEventModel.product_id == ProductModel.id)
        .order_by(LifecycleEventModel.recorded_at.desc())
        .all()
    )
    return [
        {
            "id": ev.LifecycleEventModel.id,
            "product_id": ev.LifecycleEventModel.product_id,
            "product_name": ev.name,
            "stage": ev.LifecycleEventModel.stage,
            "detail": ev.LifecycleEventModel.detail,
            "location": ev.LifecycleEventModel.location,
            "at": ev.LifecycleEventModel.recorded_at.isoformat()
        }
        for ev in events
    ]


@app.get("/api/products/{product_id}/events")
def get_product_lifecycle_events(product_id: str, db: Session = Depends(get_db)):
    """Get lifecycle events for a single product."""
    events = db.query(LifecycleEventModel).filter(LifecycleEventModel.product_id == product_id).order_by(LifecycleEventModel.recorded_at.asc()).all()
    return [
        {
            "id": ev.id,
            "product_id": ev.product_id,
            "stage": ev.stage,
            "detail": ev.detail,
            "location": ev.location,
            "at": ev.recorded_at.isoformat()
        }
        for ev in events
    ]


# --- Analytics API ---
@app.get("/api/analytics")
def get_analytics(db: Session = Depends(get_db)):
    """Compute circularity metrics, category distribution, and pathway statistics."""
    products = db.query(ProductModel).all()
    total = len(products)
    
    categories = ['Laptop', 'Smartphone', 'Tablet', 'Monitor']
    by_category = [
        {"name": cat, "value": sum(1 for p in products if p.category == cat)}
        for cat in categories
    ]
    by_category = [item for item in by_category if item["value"] > 0]

    actions = ['Reuse', 'Repair', 'Refurbish', 'Repurpose', 'Recycle']
    action_counts = {act: 0 for act in actions}
    
    for p in products:
        if p.assessments:
            action_counts[p.assessments[0].rec_action] = action_counts.get(p.assessments[0].rec_action, 0) + 1

    by_action = [{"name": act, "value": count} for act, count in action_counts.items() if count > 0]

    diags = db.query(DiagnosticModel).all()
    avg_health = round(sum(d.health_score for d in diags) / len(diags), 1) if diags else 90.0

    locations = set(ev.location for ev in db.query(LifecycleEventModel.location).distinct().all())

    return {
        "total_products": total,
        "ready_for_recovery": sum(1 for p in products if p.status == "Recovered"),
        "repair_pathways": action_counts.get("Repair", 0),
        "collection_queue": sum(1 for p in products if p.status in ["Registered", "Collected"]),
        "by_category": by_category,
        "by_action": by_action,
        "average_health_score": avg_health,
        "unique_locations": len(locations)
    }


# --- Seeding Endpoint ---
@app.post("/api/seed")
def seed_database(db: Session = Depends(get_db)):
    """Seeds the database with initial realistic prototype records if empty."""
    existing_count = db.query(ProductModel).count()
    if existing_count > 0:
        return {"message": f"Database already contains {existing_count} records.", "count": existing_count}

    initial_records = [
        {
            "id": "DPP-8421",
            "name": "Lenovo ThinkPad T480",
            "category": "Laptop",
            "confidence": 92.0,
            "status": "In repair",
            "assessment": {
                "condition": "Fair",
                "functional": "Partially functional",
                "repairability": "Repairable",
                "damage": ["Broken ports"],
                "notes": "USB-C charging port loose, power subsystem otherwise operational."
            },
            "events": [
                {"id": "EVT-101", "stage": "Registered", "detail": "Product passport created", "location": "Pune Individual Drop-off", "delta_days": 4},
                {"id": "EVT-102", "stage": "Collected", "detail": "Batch transport to Pune Central Hub", "location": "Pune Logistics Hub", "delta_days": 3},
                {"id": "EVT-103", "stage": "Assessed", "detail": "Technical intake & port diagnosis completed", "location": "Pune Technical Center", "delta_days": 2},
                {"id": "EVT-104", "stage": "In repair", "detail": "Type-C connector desoldering & replacement scheduled", "location": "Pune Repair Lab", "delta_days": 1}
            ],
            "diagnostic": {
                "device_type": "Laptop",
                "os_info": "Windows 11 Pro 64-bit",
                "cpu_info": "Intel Core i5-8350U @ 1.70GHz",
                "ram_total_gb": 16.0,
                "ram_used_gb": 5.8,
                "health_score": 85,
                "summary_findings": [
                    {"component": "CPU", "status": "PASS", "message": "4 Cores / 8 Threads operational"},
                    {"component": "Battery", "status": "WARN", "message": "Dual battery wear level at 24%"},
                    {"component": "Storage", "status": "PASS", "message": "512GB NVMe SSD health 94%"}
                ]
            }
        },
        {
            "id": "DPP-5192",
            "name": "Apple iPad Air (3rd Gen)",
            "category": "Tablet",
            "confidence": 96.0,
            "status": "Collected",
            "assessment": {
                "condition": "Good",
                "functional": "Fully functional",
                "repairability": "Repairable",
                "damage": [],
                "notes": "Minor rear casing scratches, battery healthy, display pristine."
            },
            "events": [
                {"id": "EVT-201", "stage": "Registered", "detail": "Passport created via consumer circularity portal", "location": "Mumbai Collection Kiosk", "delta_days": 2},
                {"id": "EVT-202", "stage": "Collected", "detail": "Secure batch logistics intake", "location": "Mumbai West Hub", "delta_days": 1}
            ]
        },
        {
            "id": "DPP-3104",
            "name": "Dell UltraSharp 24-inch Monitor",
            "category": "Monitor",
            "confidence": 88.0,
            "status": "Recovered",
            "assessment": {
                "condition": "Extensively damaged",
                "functional": "Not functional",
                "repairability": "Not repairable",
                "damage": ["Cracked screen", "Water damage"],
                "notes": "IPS panel shattered, internal power supply short-circuited."
            },
            "events": [
                {"id": "EVT-301", "stage": "Registered", "detail": "E-waste drop-off passport registered", "location": "Bengaluru Drop Kiosk", "delta_days": 6},
                {"id": "EVT-302", "stage": "Collected", "detail": "Routed to hazardous recovery stream", "location": "Bengaluru Recycling Hub", "delta_days": 4},
                {"id": "EVT-303", "stage": "Recovered", "detail": "Copper & circuit boards harvested; glass cullet recycled", "location": "CleanTech Smelter #4", "delta_days": 1}
            ]
        }
    ]

    now = datetime.datetime.utcnow()

    for item in initial_records:
        product = ProductModel(
            id=item["id"],
            name=item["name"],
            category=item["category"],
            confidence=item["confidence"],
            status=item["status"],
            created_at=now - datetime.timedelta(days=item["events"][0]["delta_days"])
        )
        db.add(product)

        asm_in = item["assessment"]
        rec = calculate_recommendation(
            condition=asm_in["condition"],
            functional=asm_in["functional"],
            repairability=asm_in["repairability"],
            damage=asm_in["damage"]
        )

        assessment = AssessmentModel(
            id=uid("ASM"),
            product_id=product.id,
            condition=asm_in["condition"],
            functional=asm_in["functional"],
            repairability=asm_in["repairability"],
            damage=asm_in["damage"],
            notes=asm_in["notes"],
            rec_action=rec["action"],
            rec_reason=rec["reason"],
            rec_factors=rec["factors"],
            is_safety_override=rec["isSafetyOverride"],
            created_at=now - datetime.timedelta(days=item["events"][0]["delta_days"])
        )
        db.add(assessment)

        for ev in item["events"]:
            event = LifecycleEventModel(
                id=ev["id"],
                product_id=product.id,
                stage=ev["stage"],
                detail=ev["detail"],
                location=ev["location"],
                recorded_at=now - datetime.timedelta(days=ev["delta_days"])
            )
            db.add(event)

        if "diagnostic" in item:
            diag_in = item["diagnostic"]
            diag = DiagnosticModel(
                id=uid("DIAG"),
                product_id=product.id,
                device_type=diag_in.get("device_type", "Laptop"),
                os_info=diag_in.get("os_info"),
                cpu_info=diag_in.get("cpu_info"),
                ram_total_gb=diag_in.get("ram_total_gb"),
                ram_used_gb=diag_in.get("ram_used_gb"),
                health_score=diag_in.get("health_score", 90),
                summary_findings=diag_in.get("summary_findings", []),
                created_at=now - datetime.timedelta(days=2)
            )
            db.add(diag)

    db.commit()
    return {"message": "Database seeded successfully", "count": len(initial_records)}
