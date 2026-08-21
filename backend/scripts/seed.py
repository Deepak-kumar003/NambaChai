import os
import asyncio
import logging
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone, timedelta

# Import RAG indexing service
from app.services.rag_service import index_report_data

# Explicitly load environment variables from .env
load_dotenv()

# Logging setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "healthgraph")

async def seed_data():
    patient_id = "patient_001"

    # Mask password for clean logs
    masked_uri = MONGO_URI
    if "@" in MONGO_URI:
        parts = MONGO_URI.split("@")
        masked_uri = parts[0].split(":")[0] + ":****@" + parts[1]

    logger.info(f"Targeting MongoDB URI: {masked_uri}")

    patient = {
        "_id": patient_id,
        "name": "Eleanor Vance",
        "patient_code": "HG-8492-F",
        "age": 68,
        "gender": "F",
        "vitals": {
            "bp": "142/88",
            "hr": 76,
            "spo2": 98
        },
        "ai_preference": "Balanced",
        "photo_url": "/avatars/eleanor.png"
    }

    report1 = {
        "_id": "report_hcg_001",
        "patient_id": patient_id,
        "title": "HCG, BETA, TOTAL, PREGNANCY",
        "source_lab": "DRLOGY PATHOLOGY LAB",
        "category": "Labs",
        "date": "2023-12-02",
        "file_url": "/mock-pdfs/hcg_sample.pdf",
        "page_count": 1,
        "overall_status": "Attention",
        "biomarkers": [
            {
                "name": "HCG, BETA, TOTAL, SERUM",
                "value": "60.50",
                "unit": "mIU/mL",
                "reference_range": "< 5.00",
                "status": "high",
                "change_pct": None,
                "trend_status": None,
                "bbox": { "page": 1, "x0": 55.0, "top": 240.5, "x1": 500.0, "bottom": 255.5 }
            }
        ]
    }

    report2 = {
        "_id": "report_comp_001",
        "patient_id": patient_id,
        "title": "Comprehensive Metabolic & Lipid Panel",
        "source_lab": "Quest Diagnostics",
        "category": "Labs",
        "date": "2023-11-05",
        "file_url": "/mock-pdfs/comprehensive_sample.pdf",
        "page_count": 18,
        "overall_status": "Monitor",
        "biomarkers": [
            {
                "name": "Hemoglobin",
                "value": "16.3",
                "unit": "g/dL",
                "reference_range": "13.0-17.0",
                "status": "normal",
                "change_pct": None,
                "trend_status": "STABLE",
                "bbox": { "page": 1, "x0": 45.0, "top": 360.0, "x1": 540.0, "bottom": 375.0 }
            },
            {
                "name": "Microalbumin",
                "value": "7.30",
                "unit": "mg/L",
                "reference_range": "< 20",
                "status": "normal",
                "change_pct": None,
                "trend_status": None,
                "bbox": { "page": 4, "x0": 45.0, "top": 360.0, "x1": 540.0, "bottom": 375.0 }
            },
            {
                "name": "LDL Cholesterol",
                "value": "110",
                "unit": "mg/dL",
                "reference_range": "< 100",
                "status": "high",
                "change_pct": -18.0,
                "trend_status": "IMPROVED",
                "bbox": { "page": 9, "x0": 45.0, "top": 450.0, "x1": 540.0, "bottom": 465.0 }
            },
            {
                "name": "Creatinine, Serum",
                "value": "1.8",
                "unit": "mg/dL",
                "reference_range": "0.5-1.1",
                "status": "high",
                "change_pct": 38.0,
                "trend_status": "HIGH",
                "bbox": { "page": 11, "x0": 45.0, "top": 540.0, "x1": 540.0, "bottom": 555.0 }
            },
            {
                "name": "Hemoglobin A1c",
                "value": "5.8",
                "unit": "%",
                "reference_range": "4 - 6",
                "status": "normal",
                "change_pct": 1.7,
                "trend_status": "STABLE",
                "bbox": { "page": 7, "x0": 45.0, "top": 360.0, "x1": 540.0, "bottom": 375.0 }
            }
        ]
    }

    # 1. Index into ChromaDB Vector Store
    logger.info("Indexing seed reports into ChromaDB...")
    index_report_data(
        patient_id=patient_id,
        report_id=report1["_id"],
        title=report1["title"],
        source_lab=report1["source_lab"],
        date=report1["date"],
        biomarkers=report1["biomarkers"]
    )
    index_report_data(
        patient_id=patient_id,
        report_id=report2["_id"],
        title=report2["title"],
        source_lab=report2["source_lab"],
        date=report2["date"],
        biomarkers=report2["biomarkers"]
    )
    logger.info("ChromaDB indexing complete.")

    # 2. Insert into MongoDB Atlas / Mongo instance
    client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=10000)
    try:
        await client.server_info()
        logger.info("Successfully connected to MongoDB server!")
        db = client[DB_NAME]

        await db.patients.delete_many({})
        await db.reports.delete_many({})
        await db.clinical_sessions.delete_many({})

        await db.patients.insert_one(patient)
        await db.reports.insert_many([report1, report2])

        session = {
            "_id": "session_001",
            "patient_id": patient_id,
            "token": "doctor_xyz_token",
            "created_at": datetime.now(timezone.utc),
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=15)
        }
        await db.clinical_sessions.insert_one(session)
        logger.info(f"MongoDB seeding complete! Inserted patient {patient['name']}, 2 reports, and clinical session into database '{DB_NAME}'.")
        client.close()
    except Exception as e:
        logger.error(f"Failed to connect or write to MongoDB ({masked_uri}): {e}")

if __name__ == "__main__":
    asyncio.run(seed_data())
