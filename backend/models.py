import datetime
from sqlalchemy import Column, String, Float, Integer, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from backend.database import Base

class ProductModel(Base):
    __tablename__ = "products"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)
    confidence = Column(Float, default=90.0)
    image_url = Column(String(512), nullable=True)
    status = Column(String(64), default="Registered", index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    assessments = relationship("AssessmentModel", back_populates="product", cascade="all, delete-orphan", order_by="desc(AssessmentModel.created_at)")
    diagnostics = relationship("DiagnosticModel", back_populates="product", cascade="all, delete-orphan", order_by="desc(DiagnosticModel.created_at)")
    lifecycle_events = relationship("LifecycleEventModel", back_populates="product", cascade="all, delete-orphan", order_by="asc(LifecycleEventModel.recorded_at)")


class AssessmentModel(Base):
    __tablename__ = "assessments"

    id = Column(String(64), primary_key=True, index=True)
    product_id = Column(String(64), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    condition = Column(String(64), nullable=False)  # Excellent, Good, Fair, Poor, Extensively damaged
    functional = Column(String(64), nullable=False) # Fully functional, Partially functional, Not functional
    repairability = Column(String(64), nullable=False) # Repairable, Possibly repairable, Not repairable
    damage = Column(JSON, default=list)            # List of damage tags
    notes = Column(Text, default="")
    rec_action = Column(String(64), nullable=False) # Reuse, Repair, Refurbish, Repurpose, Recycle
    rec_reason = Column(Text, nullable=False)
    rec_factors = Column(JSON, default=list)
    is_safety_override = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    product = relationship("ProductModel", back_populates="assessments")


class DiagnosticModel(Base):
    __tablename__ = "diagnostics"

    id = Column(String(64), primary_key=True, index=True)
    product_id = Column(String(64), ForeignKey("products.id", ondelete="SET NULL"), nullable=True, index=True)
    device_type = Column(String(128), default="PC / Laptop")
    os_info = Column(String(255), nullable=True)
    cpu_info = Column(String(255), nullable=True)
    ram_total_gb = Column(Float, nullable=True)
    ram_used_gb = Column(Float, nullable=True)
    storage_info = Column(JSON, default=dict)
    battery_info = Column(JSON, default=dict)
    display_info = Column(JSON, default=dict)
    network_info = Column(JSON, default=dict)
    health_score = Column(Integer, default=100) # 0-100
    diagnostic_json = Column(JSON, default=dict) # Complete diagnostic payload
    summary_findings = Column(JSON, default=list) # List of findings: { "component": "Battery", "status": "WARN", "message": "..." }
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    product = relationship("ProductModel", back_populates="diagnostics")


class LifecycleEventModel(Base):
    __tablename__ = "lifecycle_events"

    id = Column(String(64), primary_key=True, index=True)
    product_id = Column(String(64), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    stage = Column(String(64), nullable=False)      # Registered, Collected, Assessed, In repair, Recovered
    detail = Column(Text, nullable=False)
    location = Column(String(255), default="Pune hub")
    recorded_at = Column(DateTime, default=datetime.datetime.utcnow)

    product = relationship("ProductModel", back_populates="lifecycle_events")
