# HealthGraph AI 🏥⚡

An AI-powered, evidence-grounded health assistant built with Next.js 14, FastAPI, MongoDB Atlas, ChromaDB, and Groq Llama 3.3 70B.

---

## 🚀 Teammate Quickstart Guide (Running on Your Laptop)

### Prerequisites
- **Node.js** (v18+ or v20+)
- **Python** (v3.10+ or v3.11+)
- **Git**

---

### Step 1: Clone the Repository
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd healthgraph-ai
```

---

### Step 2: Set Up the Backend (Python FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   - **Windows**:
     ```powershell
     python -m venv venv
     venv\Scripts\activate
     ```
   - **Mac/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install required packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create your `.env` file inside the `backend/` folder:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Add your MongoDB Atlas URI & Groq API Key into `.env`:
   ```env
   MONGO_URI=mongodb+srv://your_user:your_password@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   DB_NAME=healthgraph
   GROQ_API_KEY=gsk_your_groq_api_key
   CHROMA_PATH=./chroma_db
   ```

5. Seed initial database data & ChromaDB vector store:
   ```bash
   python scripts/seed.py
   ```

6. Start the FastAPI backend server:
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   *Backend running at `http://127.0.0.1:8000`*

---

### Step 3: Set Up the Frontend (Next.js 14)

1. Open a new terminal tab/window and navigate to the frontend:
   ```bash
   cd healthgraph-ai/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Next.js development server:
   ```bash
   npm run dev
   ```

4. Open your browser and go to:
   ```http
   http://localhost:3000
   ```

---

## 📱 Mobile App (PWA) Testing

To test on your mobile phone:
1. Ensure your laptop and mobile phone are on the same Wi-Fi network.
2. Find your laptop's Wi-Fi IP address (`ipconfig` on Windows or `ifconfig` on Mac).
3. Open Chrome or Safari on your phone and enter:
   `http://<YOUR_LAPTOP_IP>:3000`
4. Tap **"Add to Home Screen"** to run it as a full-screen mobile app!

---

## 🛠 Project Architecture Overview

- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, Recharts, PWA Manifest.
- **Backend API**: FastAPI, Async Motor Driver, Pydantic Schema Validation.
- **AI & RAG Engine**: LangChain Groq (`llama-3.3-70b-versatile`), ChromaDB Persistent Vector Store, `pdfplumber` Bounding-Box Extractor.
- **Databases**: MongoDB Atlas (Cloud NoSQL) + ChromaDB (Local Embeddings).
