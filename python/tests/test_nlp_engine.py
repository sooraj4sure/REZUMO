import pytest
import sys
sys.path.insert(0, "..")
from nlp_engine import extract_skills, extract_sections

def test_detects_react():
    skills = extract_skills("I have experience with React and Node.js")
    assert "React" in skills["frontend"]

def test_case_insensitive():
    skills = extract_skills("DOCKER and kubernetes experience")
    assert "Docker" in skills["devops"]

def test_email_extraction():
    import re
    from nlp_engine import EMAIL_RE
    m = EMAIL_RE.search("Contact: john@example.com for details")
    assert m and m.group() == "john@example.com"

def test_github_extraction():
    from nlp_engine import GITHUB_RE
    m = GITHUB_RE.search("Visit github.com/johndoe for my projects")
    assert m and "github.com/johndoe" in m.group()

def test_sections_detected():
    text = "Education\nMCA 2024\nExperience\nDeveloper at ABC"
    sections = extract_sections(text)
    assert "education" in sections or "experience" in sections
