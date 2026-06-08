import re
from typing import Tuple, List

TECH_KEYWORDS = ["api","rest","sql","agile","scrum","oop","mvc","microservices","testing","debugging","deployment","authentication","authorization"]

def score_skills(skills: dict) -> Tuple[int, List[str]]:
    all_skills = skills.get("all", [])
    score = min(len(all_skills), 20)
    core = ["git","docker","sql","python","javascript"]
    missing = [s.title() for s in core if s.lower() not in [x.lower() for x in all_skills]]
    return score, missing

def score_experience(sections: dict, raw: str) -> Tuple[int, List[str]]:
    text = sections.get("experience", "")
    score = 0; tips = []
    if text:
        score += 7
        bullets = len(re.findall(r"[•\-\*]", text))
        score += min(bullets, 5)
        nums = re.findall(r"\d+[\%\+x]?", text)
        score += min(len(nums), 5)
        if len(nums) < 2: tips.append("Add measurable achievements (%, numbers)")
        if bullets < 3: tips.append("Use bullet points in experience section")
    else:
        tips.append("No work experience section found")
    return min(score, 17), tips

def score_projects(sections: dict) -> Tuple[int, List[str]]:
    text = sections.get("projects", "")
    score = 0; tips = []
    if text:
        count = len(re.findall(r"(?im)^(project|app|system|platform|website|tool)", text))
        score += min(count * 3, 9)
        tech = re.findall(r"(?i)\b(react|node|python|java|sql|mongodb)\b", text)
        score += min(len(set(tech)), 4)
        if "github" in text.lower() or "deployed" in text.lower(): score += 2
        if count < 2: tips.append("Add at least 2-3 projects with GitHub links")
    else:
        tips.append("No projects section found — add 2-3 projects")
    return min(score, 15), tips

def score_structure(sections: dict) -> Tuple[int, List[str]]:
    expected = ["education","experience","skills","projects","certifications","achievements"]
    found = [s for s in expected if s in sections]
    missing = [s.title() for s in expected if s not in sections]
    return min(len(found) * 2, 12), ([f"Missing section: {m}" for m in missing] if missing else [])

def score_education(sections: dict) -> Tuple[int, List[str]]:
    text = sections.get("education", "")
    score = 0; tips = []
    if text:
        score += 5
        degrees = ["b.tech","mca","mba","bsc","msc","bachelor","master","b.e","m.tech"]
        if any(d in text.lower() for d in degrees): score += 3
        if re.search(r"\b(cgpa|gpa|%|percentage)\b", text, re.I): score += 2
        else: tips.append("Add your CGPA or percentage to education")
    else:
        tips.append("No education section found")
    return score, tips

def score_keywords(raw: str) -> int:
    words = raw.split()
    if not words: return 0
    hits = sum(1 for k in TECH_KEYWORDS if k.lower() in raw.lower())
    density = hits / max(len(words) / 100, 1)
    return min(int(density * 2), 8)

def score_contact(parsed: dict) -> int:
    pts = 0
    if parsed.get("email"): pts += 2
    if parsed.get("phone"): pts += 2
    if parsed.get("linkedin"): pts += 2
    if parsed.get("github"): pts += 1
    return pts

def score_certifications(sections: dict) -> int:
    text = sections.get("certifications", "")
    if not text: return 0
    count = max(len(text.split("\n")), 1)
    return min(count * 2, 5)

def score_formatting(raw: str) -> int:
    wc = len(raw.split())
    return 2 if 400 <= wc <= 800 else 1 if 300 <= wc <= 1000 else 0

def calculate_ats_score(parsed: dict) -> dict:
    sections = parsed.get("sections", {})
    raw      = parsed.get("raw_text", "")
    skills   = parsed.get("skills", {})

    s_skills,  t1 = score_skills(skills)
    s_exp,     t2 = score_experience(sections, raw)
    s_proj,    t3 = score_projects(sections)
    s_struct,  t4 = score_structure(sections)
    s_edu,     t5 = score_education(sections)
    s_kw           = score_keywords(raw)
    s_contact      = score_contact(parsed)
    s_cert         = score_certifications(sections)
    s_fmt          = score_formatting(raw)
    s_linkedin     = 2 if parsed.get("linkedin") else 0
    s_github       = 2 if parsed.get("github") else 0

    total = (s_skills + s_exp + s_proj + s_struct + s_edu +
             s_kw + s_contact + s_cert + s_fmt + s_linkedin + s_github)
    tips = t1 + t2 + t3 + t4 + t5
    grade = ("Excellent" if total >= 85 else "Good" if total >= 70 else "Average" if total >= 55 else "Needs work")

    return {
        "total": total,
        "breakdown": {
            "skills": s_skills, "experience": s_exp, "projects": s_proj,
            "structure": s_struct, "education": s_edu, "keywords": s_kw,
            "contact": s_contact, "certifications": s_cert,
            "formatting": s_fmt, "linkedin": s_linkedin, "github": s_github,
        },
        "tips": tips,
        "missing_skills": t1,
        "grade": grade,
    }
