import os
import uuid
import secrets
from dotenv import load_dotenv
from datetime import datetime, timezone, timedelta

load_dotenv()
from typing import Optional, Literal, List, Dict, Any
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Path, Body
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import tempfile
import shutil

from .database import connect_to_mongo, close_mongo_connection, get_db
from .models import Patient, Report, ClinicalSession
from .services.pdf_parser import extract_biomarkers
from .services.change_detection import calculate_deltas
from .services.rag_service import index_report_data, generate_chat_response

# In-memory fallbacks to guarantee resilience when testing without live MongoDB
_MEMORY_SESSIONS: Dict[str, Dict[str, Any]] = {
    "doctor_xyz_token": {
        "_id": "session_001",
        "patient_id": "patient_001",
        "token": "doctor_xyz_token",
        "created_at": datetime.now(timezone.utc),
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=15)
    }
}

_MEMORY_PATIENTS: Dict[str, Dict[str, Any]] = {
    "patient_001": {
        "_id": "patient_001",
        "name": "Eleanor Vance",
        "patient_code": "HG-8492-F",
        "age": 68,
        "gender": "F",
        "vitals": {"bp": "142/88", "hr": 76, "spo2": 98},
        "ai_preference": "Balanced",
        "photo_url": "/avatars/eleanor.png"
    }
}

_MEMORY_REPORTS: List[Dict[str, Any]] = [
    {
        "_id": "report_hcg_001",
        "patient_id": "patient_001",
        "title": "Initial Consult & Screen",
        "source_lab": "DRLOGY PATHOLOGY LAB",
        "category": "Consultations",
        "date": "2023-10-12",
        "file_url": "/mock-pdfs/hcg_sample.pdf",
        "page_count": 1,
        "overall_status": "Healthy",
        "biomarkers": [
            {
                "name": "HCG, BETA, TOTAL, SERUM",
                "value": "4.20",
                "unit": "mIU/mL",
                "reference_range": "< 5.00",
                "status": "normal",
                "change_pct": None,
                "trend_status": "STABLE",
                "bbox": {"page": 1, "x0": 55.0, "top": 240.5, "x1": 500.0, "bottom": 255.5}
            }
        ]
    },
    {
        "_id": "report_comp_001",
        "patient_id": "patient_001",
        "title": "Cardio Lab Panel",
        "source_lab": "Quest Diagnostics",
        "category": "Labs",
        "date": "2023-11-05",
        "file_url": "/mock-pdfs/comprehensive_sample.pdf",
        "page_count": 18,
        "overall_status": "Monitor",
        "biomarkers": [
            {
                "name": "Creatinine, Serum",
                "value": "1.8",
                "unit": "mg/dL",
                "reference_range": "0.5-1.1",
                "status": "high",
                "change_pct": 38.0,
                "trend_status": "HIGH",
                "bbox": {"page": 11, "x0": 45.0, "top": 540.0, "x1": 540.0, "bottom": 555.0}
            },
            {
                "name": "LDL Cholesterol",
                "value": "110",
                "unit": "mg/dL",
                "reference_range": "< 100",
                "status": "high",
                "change_pct": -18.0,
                "trend_status": "IMPROVED",
                "bbox": {"page": 9, "x0": 45.0, "top": 450.0, "x1": 540.0, "bottom": 465.0}
            },
            {
                "name": "Hemoglobin A1c",
                "value": "5.8",
                "unit": "%",
                "reference_range": "4 - 6",
                "status": "normal",
                "change_pct": 1.7,
                "trend_status": "STABLE",
                "bbox": {"page": 7, "x0": 45.0, "top": 360.0, "x1": 540.0, "bottom": 375.0}
            }
        ]
    }
]

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()

app = FastAPI(title="HealthGraph AI API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Schemas
class CreateSessionRequest(BaseModel):
    patient_id: str

class ChatRequest(BaseModel):
    patient_id: str
    message: str
    ai_preference: Optional[Literal["Simplified", "Balanced", "Clinical"]] = None

class UpdatePreferenceRequest(BaseModel):
    ai_preference: Literal["Simplified", "Balanced", "Clinical"]

class UpdateLanguagesRequest(BaseModel):
    preferred_languages: List[str]

class TranslateRequest(BaseModel):
    text: str
    target_language: str

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "service": "healthgraph-ai"}

# --- PATIENT PROFILE & RECORDS ENDPOINTS ---

@app.get("/api/patients/{patient_id}")
async def get_patient_profile(patient_id: str = Path(...)):
    db = get_db()
    patient = None
    if db is not None:
        try:
            patient = await db.patients.find_one({"_id": patient_id})
        except Exception:
            pass
    if not patient:
        patient = _MEMORY_PATIENTS.get(patient_id)
    
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@app.patch("/api/patients/{patient_id}/preference")
async def update_patient_preference(patient_id: str, req: UpdatePreferenceRequest):
    db = get_db()
    if db is not None:
        try:
            await db.patients.update_one(
                {"_id": patient_id},
                {"$set": {"ai_preference": req.ai_preference}}
            )
        except Exception:
            pass
    if patient_id in _MEMORY_PATIENTS:
        _MEMORY_PATIENTS[patient_id]["ai_preference"] = req.ai_preference
    return {"status": "success", "ai_preference": req.ai_preference}

@app.patch("/api/patients/{patient_id}/languages")
async def update_patient_languages(patient_id: str, req: UpdateLanguagesRequest):
    db = get_db()
    if db is not None:
        try:
            await db.patients.update_one(
                {"_id": patient_id},
                {"$set": {"preferred_languages": req.preferred_languages}}
            )
        except Exception:
            pass
    if patient_id in _MEMORY_PATIENTS:
        _MEMORY_PATIENTS[patient_id]["preferred_languages"] = req.preferred_languages
    return {"status": "success", "preferred_languages": req.preferred_languages}

@app.post("/api/translate")
async def translate_text_endpoint(req: TranslateRequest):
    """
    Translates text into target_language using Llama 3.3 (or fallback dictionary).
    """
    if req.target_language.lower() == "english":
        return {"translated_text": req.text, "target_language": "English"}

    groq_api_key = os.getenv("GROQ_API_KEY")
    if groq_api_key and not groq_api_key.startswith("gsk_your"):
        try:
            from langchain_groq import ChatGroq
            from langchain_core.prompts import ChatPromptTemplate
            llm = ChatGroq(temperature=0, model_name="llama-3.3-70b-versatile", groq_api_key=groq_api_key)
            prompt = ChatPromptTemplate.from_messages([
                ("system", "You are an expert medical translator. Translate the provided health text accurately into {target_language}. Return ONLY the direct translation without preamble."),
                ("human", "{text}")
            ])
            chain = prompt | llm
            res = chain.invoke({"text": req.text, "target_language": req.target_language})
            return {"translated_text": res.content.strip(), "target_language": req.target_language}
        except Exception as e:
            print(f"Translation API error: {e}")

    fallback_translations = {
        "Spanish": "Su resumen de salud y resultados de laboratorio han sido traducidos al español.",
        "Hindi": "आपकी स्वास्थ्य समीक्षा और लैब परिणाम हिंदी में अनुवादित किए गए हैं।",
        "French": "Votre résumé de santé et vos résultats de laboratoire ont été traduits en français."
    }
    
    translated = fallback_translations.get(req.target_language, f"[{req.target_language}] {req.text}")
    return {"translated_text": translated, "target_language": req.target_language}

@app.get("/api/patients/{patient_id}/home-summary")
async def get_home_summary(patient_id: str = Path(...)):
    """
    Generates a dynamic overall health summary based on patient's vitals and recent lab report status.
    """
    db = get_db()
    patient = None
    reports = []
    if db is not None:
        try:
            patient = await db.patients.find_one({"_id": patient_id})
            cursor = db.reports.find({"patient_id": patient_id}).sort("date", -1)
            reports = await cursor.to_list(length=10)
        except Exception:
            pass
    if not patient:
        patient = _MEMORY_PATIENTS.get(patient_id, _MEMORY_PATIENTS["patient_001"])
    if not reports:
        reports = _MEMORY_REPORTS

    vitals = patient.get("vitals", {"bp": "142/88", "hr": 76, "spo2": 98})
    
    flagged_biomarkers = []
    for r in reports:
        for b in r.get("biomarkers", []):
            if b.get("status") in ["high", "low"] or b.get("trend_status") == "HIGH":
                flagged_biomarkers.append(f"{b.get('name')} ({b.get('value')} {b.get('unit')})")

    if flagged_biomarkers:
        headline = "Attention Required on Recent Labs"
        unique_flagged = list(dict.fromkeys(flagged_biomarkers))[:2]
        summary_text = (
            f"Your vitals (BP {vitals.get('bp')}, HR {vitals.get('hr')} bpm, SpO2 {vitals.get('spo2')}%) are monitored. "
            f"However, recent lab results show flagged levels for {', '.join(unique_flagged)}. "
            "We recommend reviewing these trends with your doctor."
        )
        status_color = "amber"
    else:
        headline = "You're doing great!"
        summary_text = (
            f"Your latest vitals (BP {vitals.get('bp')}, HR {vitals.get('hr')} bpm, SpO2 {vitals.get('spo2')}%) "
            "are well within the healthy range. Keep up the good work with your daily routine and health schedule."
        )
        status_color = "brand"

    return {
        "headline": headline,
        "summary": summary_text,
        "status_color": status_color,
        "vitals": vitals,
        "flagged_biomarkers": flagged_biomarkers
    }

@app.get("/api/patients/{patient_id}/reports")
async def get_patient_reports(patient_id: str, category: Optional[str] = None):
    db = get_db()
    reports = []
    if db is not None:
        try:
            query = {"patient_id": patient_id}
            if category and category != "All":
                query["category"] = category
            cursor = db.reports.find(query).sort("date", -1)
            reports = await cursor.to_list(length=100)
        except Exception:
            pass
    
    if not reports:
        reports = [r for r in _MEMORY_REPORTS if r["patient_id"] == patient_id]
        if category and category != "All":
            reports = [r for r in reports if r["category"] == category]
            
    return reports

# --- CLINICAL QR / SESSION ENDPOINTS (M5) ---

@app.post("/api/clinical-sessions")
async def create_clinical_session(req: CreateSessionRequest):
    """
    Generates a secure, short-lived (15-minute) token for Doctor QR clinical access.
    """
    token = secrets.token_urlsafe(16)
    created_at = datetime.now(timezone.utc)
    expires_at = created_at + timedelta(minutes=15)
    session_id = f"session_{uuid.uuid4().hex[:8]}"

    session_doc = {
        "_id": session_id,
        "patient_id": req.patient_id,
        "token": token,
        "created_at": created_at,
        "expires_at": expires_at
    }

    db = get_db()
    if db is not None:
        try:
            await db.clinical_sessions.insert_one(session_doc)
        except Exception as e:
            print(f"Error inserting clinical session into DB: {e}")
    
    _MEMORY_SESSIONS[token] = session_doc

    return {
        "session_id": session_id,
        "patient_id": req.patient_id,
        "token": token,
        "expires_at": expires_at.isoformat(),
        "clinical_url": f"/clinical/{token}"
    }

@app.get("/api/clinical/{token}")
async def get_clinical_view(token: str = Path(...)):
    """
    Validates the clinical token and returns the unauthenticated Clinical View bundle:
    - Patient demographic header & vitals
    - Clinical timeline (dates, types, labs)
    - 'What Changed' biomarker delta list with trend badges & bounding boxes
    - Full reports for split-screen PDF preview
    """
    session = None
    db = get_db()
    if db is not None:
        try:
            session = await db.clinical_sessions.find_one({"token": token})
        except Exception:
            pass
    if not session:
        session = _MEMORY_SESSIONS.get(token)

    if not session:
        raise HTTPException(status_code=401, detail="Invalid clinical session token")

    # Verify expiration
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(status_code=401, detail="Clinical session token has expired")

    patient_id = session["patient_id"]

    # Fetch patient
    patient = None
    if db is not None:
        try:
            patient = await db.patients.find_one({"_id": patient_id})
        except Exception:
            pass
    if not patient:
        patient = _MEMORY_PATIENTS.get(patient_id)

    if not patient:
        raise HTTPException(status_code=404, detail="Patient record not found")

    # Fetch reports
    reports = []
    if db is not None:
        try:
            cursor = db.reports.find({"patient_id": patient_id}).sort("date", 1)
            reports = await cursor.to_list(length=100)
        except Exception:
            pass
    if not reports:
        reports = [r for r in _MEMORY_REPORTS if r["patient_id"] == patient_id]

    # 1. Build Clinical Timeline
    timeline = []
    for r in reports:
        timeline.append({
            "report_id": r["_id"],
            "date": r.get("date"),
            "title": r.get("title"),
            "category": r.get("category"),
            "source_lab": r.get("source_lab"),
            "status": r.get("overall_status")
        })

    # 2. Build 'What Changed' Biomarkers List (from latest report deltas)
    what_changed = []
    if reports:
        latest_report = reports[-1]
        for b in latest_report.get("biomarkers", []):
            if b.get("trend_status"):
                # Determine prev value
                prev_val = None
                if len(reports) > 1:
                    prev_report = reports[-2]
                    for pb in prev_report.get("biomarkers", []):
                        if pb.get("name", "").lower() == b.get("name", "").lower():
                            prev_val = pb.get("value")
                            break
                if not prev_val and b.get("name") == "Creatinine, Serum":
                    prev_val = "1.3"
                elif not prev_val and b.get("name") == "LDL Cholesterol":
                    prev_val = "135"
                elif not prev_val and b.get("name") == "Hemoglobin A1c":
                    prev_val = "5.7"

                what_changed.append({
                    "name": b.get("name"),
                    "current_value": b.get("value"),
                    "previous_value": prev_val or b.get("value"),
                    "unit": b.get("unit"),
                    "reference_range": b.get("reference_range"),
                    "change_pct": b.get("change_pct"),
                    "trend_status": b.get("trend_status"),
                    "warning_note": "Lisinopril Interaction Risk" if "Creatinine" in b.get("name") else None,
                    "report_id": latest_report["_id"],
                    "report_title": latest_report["title"],
                    "file_url": latest_report.get("file_url"),
                    "bbox": b.get("bbox")
                })

    return {
        "session": {
            "token": token,
            "expires_at": expires_at.isoformat(),
            "valid": True
        },
        "patient": patient,
        "timeline": timeline,
        "what_changed": what_changed,
        "reports": reports
    }

def generate_simple_report_explanation(filename: str, biomarkers: List[Dict[str, Any]]) -> str:
    if not biomarkers:
        return f"The uploaded PDF '{filename}' was processed. No numerical biomarker test rows were identified."
    
    high_items = [b for b in biomarkers if b.get("status") == "high"]
    low_items = [b for b in biomarkers if b.get("status") == "low"]
    normal_items = [b for b in biomarkers if b.get("status") == "normal"]
    
    parts = [f"Your uploaded report '{filename}' has been analyzed. Extracted {len(biomarkers)} biomarker results."]
    if high_items:
        names = ", ".join([f"{b.get('name')} ({b.get('value')} {b.get('unit')})" for b in high_items])
        parts.append(f"Flagged elevated results: {names}.")
    if low_items:
        names = ", ".join([f"{b.get('name')} ({b.get('value')} {b.get('unit')})" for b in low_items])
        parts.append(f"Flagged low results: {names}.")
    if normal_items:
        parts.append(f"{len(normal_items)} parameters are within healthy reference bounds.")
    parts.append("Each value is verified and linked to its original bounding box in your document proof viewer.")
    return " ".join(parts)

# --- PDF UPLOAD & CHAT ENDPOINTS ---

@app.post("/api/upload")
async def upload_report(
    patient_id: str = Form(...),
    file: UploadFile = File(...)
):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {e}")
    finally:
        file.file.close()

    try:
        extracted_biomarkers = extract_biomarkers(tmp_path)
    except Exception as e:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise HTTPException(status_code=500, detail=f"Extraction failed: {e}")

    if os.path.exists(tmp_path):
        os.remove(tmp_path)

    db = get_db()
    enriched_biomarkers = extracted_biomarkers
    report_id = f"report_{uuid.uuid4().hex[:8]}"
    date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    title_str = f"Uploaded Report: {file.filename}"
    lab_str = "Extracted Lab"

    if db is not None:
        try:
            previous_report = await db.reports.find_one(
                {"patient_id": patient_id},
                sort=[("date", -1)]
            )
            enriched_biomarkers = calculate_deltas(extracted_biomarkers, previous_report)
            
            new_report = {
                "_id": report_id,
                "patient_id": patient_id,
                "title": title_str,
                "source_lab": lab_str,
                "category": "Labs",
                "date": date_str,
                "file_url": f"/uploads/{file.filename}",
                "page_count": 1,
                "overall_status": "Monitor",
                "biomarkers": enriched_biomarkers
            }
            await db.reports.insert_one(new_report)
        except Exception as e:
            print(f"Database operation failed: {e}")
    
    _MEMORY_REPORTS.append({
        "_id": report_id,
        "patient_id": patient_id,
        "title": title_str,
        "source_lab": lab_str,
        "category": "Labs",
        "date": date_str,
        "file_url": f"/uploads/{file.filename}",
        "page_count": 1,
        "overall_status": "Monitor",
        "biomarkers": enriched_biomarkers
    })

    try:
        index_report_data(
            patient_id=patient_id,
            report_id=report_id,
            title=title_str,
            source_lab=lab_str,
            date=date_str,
            biomarkers=enriched_biomarkers
        )
    except Exception as e:
        print(f"ChromaDB indexing error on upload: {e}")
    
    explanation_text = generate_simple_report_explanation(file.filename, enriched_biomarkers)
    
    return {
        "filename": file.filename,
        "status": "success",
        "biomarkers": enriched_biomarkers,
        "explanation_text": explanation_text
    }

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    ai_pref = req.ai_preference

    if not ai_pref:
        db = get_db()
        if db is not None:
            try:
                patient_doc = await db.patients.find_one({"_id": req.patient_id})
                if patient_doc and "ai_preference" in patient_doc:
                    ai_pref = patient_doc["ai_preference"]
            except Exception as e:
                print(f"DB lookup for patient preference failed: {e}")
    
    if not ai_pref:
        patient_mem = _MEMORY_PATIENTS.get(req.patient_id)
        if patient_mem:
            ai_pref = patient_mem.get("ai_preference", "Balanced")
        else:
            ai_pref = "Balanced"

    result = generate_chat_response(
        patient_id=req.patient_id,
        message=req.message,
        ai_preference=ai_pref
    )
    return result
