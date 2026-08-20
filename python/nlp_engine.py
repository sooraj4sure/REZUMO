import re
import spacy

nlp = spacy.load("en_core_web_sm")

SKILL_MAP = {
    "frontend":  ["react","vue","angular","nextjs","tailwind","typescript","javascript","html","css","redux","graphql"],
    "backend":   ["node","express","fastapi","django","flask","spring","laravel","nestjs","rails"],
    "database":  ["mongodb","postgresql","mysql","redis","cassandra","firebase","sqlite","oracle"],
    "devops":    ["docker","kubernetes","jenkins","github actions","ci/cd","terraform","ansible","linux"],
    "cloud":     ["aws","azure","gcp","s3","ec2","lambda","cloudfront"],
    "ml":        ["tensorflow","pytorch","scikit-learn","pandas","numpy","keras","nlp","opencv","huggingface"],
    "languages": ["python","java","c++","go","rust","kotlin","swift","php","ruby","scala"],
    "tools":     ["git","postman","jira","figma","linux","nginx","webpack","vite"],
}

EMAIL_RE    = re.compile(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", re.I)
PHONE_RE    = re.compile(r"(\+?\d[\d\s\-().]{8,}\d)")
LINKEDIN_RE = re.compile(r"linkedin\.com/in/[\w-]+", re.I)
GITHUB_RE   = re.compile(r"github\.com/[\w-]+", re.I)

def extract_skills(text: str) -> dict:
    lower = text.lower()
    found = {cat: [] for cat in SKILL_MAP}
    for cat, skills in SKILL_MAP.items():
        for skill in skills:
            if re.search(rf"\b{re.escape(skill)}\b", lower):
                found[cat].append(skill.title())
    found["all"] = [s for lst in found.values() for s in lst]
    return found

def extract_sections(text: str) -> dict:
    sections = {}
    headers = ["education","experience","projects","skills","certifications","achievements","summary","objective"]
    pattern = r"(?im)^(" + "|".join(headers) + r")[:\s]*$"
    parts = re.split(pattern, text)
    for i in range(1, len(parts) - 1, 2):
        sections[parts[i].lower()] = parts[i + 1].strip()
    return sections

def parse_resume_text(text: str) -> dict:
    doc  = nlp(text[:10000])
    name = next((e.text for e in doc.ents if e.label_ == "PERSON"), "")
    email_m    = EMAIL_RE.search(text)
    phone_m    = PHONE_RE.search(text)
    linkedin_m = LINKEDIN_RE.search(text)
    github_m   = GITHUB_RE.search(text)
    return {
        "name":     name,
        "email":    email_m.group() if email_m else "",
        "phone":    phone_m.group(1) if phone_m else "",
        "linkedin": linkedin_m.group() if linkedin_m else "",
        "github":   github_m.group() if github_m else "",
        "skills":   extract_skills(text),
        "sections": extract_sections(text),
        "raw_text": text,
    }
