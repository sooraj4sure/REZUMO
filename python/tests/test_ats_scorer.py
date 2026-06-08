import pytest
import sys
sys.path.insert(0, "..")
from ats_scorer import calculate_ats_score, score_skills, score_contact, score_formatting, score_structure

SAMPLE = {
    "skills":   {"all": ["React","Python","Node.js"]},
    "sections": {"education": "MCA 2024 8.5 CGPA", "experience": "• Built APIs • 80% improvement", "projects": "Project React Node.js deployed github"},
    "raw_text": "React Python developer " * 30,
    "email": "test@test.com", "phone": "9876543210", "linkedin": "linkedin.com/in/test", "github": "github.com/test",
}

def test_total_in_range():
    result = calculate_ats_score(SAMPLE)
    assert 0 <= result["total"] <= 100

def test_skills_capped_at_20():
    score, _ = score_skills({"all": [f"Skill{i}" for i in range(50)]})
    assert score == 20

def test_empty_skills_zero():
    score, _ = score_skills({"all": []})
    assert score == 0

def test_contact_full_score():
    assert score_contact({"email":"a@b.com","phone":"123","linkedin":"li","github":"gh"}) == 7

def test_contact_no_github():
    assert score_contact({"email":"a@b.com","phone":"123","linkedin":"li","github":""}) == 6

def test_formatting_ideal():
    assert score_formatting("word " * 600) == 2

def test_formatting_short():
    assert score_formatting("short") == 0

def test_structure_all_sections():
    score, _ = score_structure({"education":"","experience":"","skills":"","projects":"","certifications":"","achievements":""})
    assert score == 12

def test_grade_needs_work():
    result = calculate_ats_score({"skills":{"all":[]},"sections":{},"raw_text":"","email":"","phone":"","linkedin":"","github":""})
    assert result["grade"] == "Needs work"

def test_breakdown_keys_present():
    result = calculate_ats_score(SAMPLE)
    for key in ["skills","experience","projects","structure","education","keywords","contact","certifications","formatting","linkedin","github"]:
        assert key in result["breakdown"]
