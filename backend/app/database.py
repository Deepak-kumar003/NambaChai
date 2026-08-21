import os
import logging
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Explicitly load .env file variables
load_dotenv()

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "healthgraph")

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    global MONGO_URI, DB_NAME
    # Re-read env vars in case they changed
    load_dotenv()
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME = os.getenv("DB_NAME", "healthgraph")

    # Mask password for clean logs
    masked_uri = MONGO_URI
    if "@" in MONGO_URI:
        parts = MONGO_URI.split("@")
        masked_uri = parts[0].split(":")[0] + ":****@" + parts[1]

    try:
        logger.info(f"Connecting to MongoDB at {masked_uri}...")
        db_instance.client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=8000)
        # Verify connection with server_info
        await db_instance.client.server_info()
        db_instance.db = db_instance.client[DB_NAME]
        logger.info(f"Connected to MongoDB database '{DB_NAME}' successfully!")
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB ({masked_uri}): {e}")
        db_instance.db = None

async def close_mongo_connection():
    if db_instance.client:
        logger.info("Closing MongoDB connection...")
        db_instance.client.close()
        logger.info("MongoDB connection closed.")

def get_db():
    return db_instance.db
