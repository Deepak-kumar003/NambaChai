from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime

class Vitals(BaseModel):
    bp: str
    hr: int
    spo2: int

class Patient(BaseModel):
    id: str = Field(alias="_id")
    name: str
    patient_code: str
    age: int
    gender: str
    vitals: Vitals
    ai_preference: Literal["Simplified", "Balanced", "Clinical"]
    preferred_languages: List[str] = ["English", "Spanish", "Hindi", "French"]
    photo_url: str

class BBox(BaseModel):
    page: int
    x0: float
    top: float
    x1: float
    bottom: float

class Biomarker(BaseModel):
    name: str
    value: str
    unit: str
    reference_range: str
    status: Literal["normal", "high", "low"]
    change_pct: Optional[float] = None
    trend_status: Optional[Literal["HIGH", "LOW", "IMPROVED", "STABLE"]] = None
    bbox: BBox

class Report(BaseModel):
    id: str = Field(alias="_id")
    patient_id: str
    title: str
    source_lab: str
    category: Literal["Labs", "Imaging", "Consultations"]
    date: str
    file_url: str
    page_count: int
    overall_status: Literal["Healthy", "Monitor", "Attention"]
    biomarkers: List[Biomarker]

class ClinicalSession(BaseModel):
    id: str = Field(alias="_id")
    patient_id: str
    token: str
    created_at: datetime
    expires_at: datetime
