from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Assessment Schemas ---
class AssessmentBase(BaseModel):
    condition: str = Field(..., example="Fair") # Excellent, Good, Fair, Poor, Extensively damaged
    functional: str = Field(..., example="Partially functional") # Fully functional, Partially functional, Not functional
    repairability: str = Field(..., example="Possibly repairable") # Repairable, Possibly repairable, Not repairable
    damage: List[str] = Field(default_factory=list, example=["Cracked screen"])
    notes: Optional[str] = Field(default="", example="Screen cracked on bottom right.")

class AssessmentCreate(AssessmentBase):
    product_id: Optional[str] = None

class RecommendationResponse(BaseModel):
    action: str = Field(..., example="Repair") # Reuse, Repair, Refurbish, Repurpose, Recycle
    reason: str
    factors: List[str]
    isSafetyOverride: bool = False

class AssessmentResponse(AssessmentBase):
    id: str
    product_id: str
    rec_action: str
    rec_reason: str
    rec_factors: List[str]
    is_safety_override: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Lifecycle Event Schemas ---
class LifecycleEventBase(BaseModel):
    stage: str = Field(..., example="Registered") # Registered, Collected, Assessed, In repair, Recovered
    detail: str = Field(..., example="Item registered in Circular OS")
    location: str = Field(default="Pune hub", example="Pune hub")

class LifecycleEventCreate(LifecycleEventBase):
    id: Optional[str] = None
    product_id: str
    at: Optional[datetime] = None

class LifecycleEventResponse(LifecycleEventBase):
    id: str
    product_id: str
    at: datetime = Field(..., alias="recorded_at")

    class Config:
        from_attributes = True
        populate_by_name = True


# --- Diagnostic Schemas ---
class DiagnosticCreate(BaseModel):
    id: Optional[str] = None
    product_id: Optional[str] = None
    device_type: Optional[str] = "PC / Laptop"
    os_info: Optional[str] = None
    cpu_info: Optional[str] = None
    ram_total_gb: Optional[float] = None
    ram_used_gb: Optional[float] = None
    storage_info: Optional[Dict[str, Any]] = None
    battery_info: Optional[Dict[str, Any]] = None
    display_info: Optional[Dict[str, Any]] = None
    network_info: Optional[Dict[str, Any]] = None
    health_score: int = Field(default=100, ge=0, le=100)
    diagnostic_json: Dict[str, Any] = Field(default_factory=dict)
    summary_findings: List[Dict[str, Any]] = Field(default_factory=list)

class DiagnosticResponse(BaseModel):
    id: str
    product_id: Optional[str] = None
    device_type: str
    os_info: Optional[str]
    cpu_info: Optional[str]
    ram_total_gb: Optional[float]
    ram_used_gb: Optional[float]
    storage_info: Optional[Dict[str, Any]]
    battery_info: Optional[Dict[str, Any]]
    display_info: Optional[Dict[str, Any]]
    network_info: Optional[Dict[str, Any]]
    health_score: int
    diagnostic_json: Dict[str, Any]
    summary_findings: List[Dict[str, Any]]
    created_at: datetime

    class Config:
        from_attributes = True


# --- Product Schemas ---
class ProductCreate(BaseModel):
    id: Optional[str] = None # If not provided, will be generated (e.g. DPP-XXXX)
    name: str = Field(..., example="Lenovo ThinkPad T480")
    category: str = Field(..., example="Laptop")
    confidence: float = Field(default=90.0, example=92.0)
    image: Optional[str] = Field(default=None, alias="image_url")
    assessment: Optional[AssessmentBase] = None
    status: Optional[str] = "Registered"

    class Config:
        populate_by_name = True

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None

class ProductResponse(BaseModel):
    id: str
    name: str
    category: str
    confidence: float
    image: Optional[str] = Field(default=None, alias="image_url")
    status: str
    createdAt: datetime = Field(..., alias="created_at")
    assessment: AssessmentBase
    recommendation: RecommendationResponse
    events: List[LifecycleEventResponse] = []
    diagnostics: List[DiagnosticResponse] = []

    class Config:
        from_attributes = True
        populate_by_name = True


# --- Miscellaneous Schemas ---
class UploadResponse(BaseModel):
    filename: str
    url: str
    size: int
    content_type: str

class AnalyticsResponse(BaseModel):
    total_products: int
    ready_for_recovery: int
    repair_pathways: int
    collection_queue: int
    by_category: List[Dict[str, Any]]
    by_action: List[Dict[str, Any]]
    average_health_score: float
    unique_locations: int
