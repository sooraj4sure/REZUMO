from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pdfplumber, requests, tempfile, os
from docx import Document
from dotenv import load_dotenv

load_dotenv()

from nlp_engine import parse_resume_text
from ats_scorer import calculate_ats_score
from recommender import recommend, load_corpus

app = FastAPI(title="ATS Parser Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    try:
        load_corpus()
    except Exception as e:
        print(f"Warning: Could not load corpus: {e}")

class ParseRequest(BaseModel):
    file_url: str
    file_type: str

class RecommendRequest(BaseModel):
    resume_text: str
    skills: list[str]
    top_n: int = 5

@app.get("/")
def root():
    return {"status": "ATS Parser Service running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/parse")
async def parse_resume(req: ParseRequest):
    resp = requests.get(req.file_url, timeout=30)
    if resp.status_code != 200:
        raise HTTPException(400, "Could not download file")
    ext = ".pdf" if "pdf" in req.file_type else ".docx"
    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
        tmp.write(resp.content)
        tmp_path = tmp.name
    try:
        text = extract_pdf(tmp_path) if ext == ".pdf" else extract_docx(tmp_path)
        return parse_resume_text(text)
    finally:
        os.unlink(tmp_path)

@app.post("/ats-score")
async def ats_score(parsed: dict):
    return calculate_ats_score(parsed)

@app.post("/recommend")
async def get_recommendations(req: RecommendRequest):
    return recommend(req.resume_text, req.skills, req.top_n)

def extract_pdf(path: str) -> str:
    pages = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t:
                pages.append(t)
    return "\n".join(pages)

def extract_docx(path: str) -> str:
    doc = Document(path)
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
