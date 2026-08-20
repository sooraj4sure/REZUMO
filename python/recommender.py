# import numpy as np
# import re
# import os
# from sklearn.feature_extraction.text import TfidfVectorizer
# from sklearn.metrics.pairwise import cosine_similarity
# from pymongo import MongoClient
# from dotenv import load_dotenv

# load_dotenv()

# _jobs = []
# _tfidf_mat = None
# _vectorizer = None

# SKILL_TOKENS = [
#     "python","java","javascript","typescript","react","angular","vue","node","django",
#     "flask","fastapi","spring","docker","kubernetes","aws","azure","gcp","mongodb",
#     "postgresql","mysql","redis","git","graphql","kafka","terraform","jenkins","ci/cd",
# ]

# def load_corpus():
#     global _jobs, _tfidf_mat, _vectorizer
#     mongo_uri = os.environ.get("MONGODB_URI")
#     if not mongo_uri:
#         print("MONGODB_URI not set — skipping corpus load")
#         return
#     try:
#         client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
#         col = client.ats_db.job_postings
#         print("Loading job corpus from MongoDB...")
#         _jobs = list(col.find({}, {"_id": 0, "jobId": 1, "title": 1, "company": 1, "corpus": 1, "skillsDesc": 1, "salaryMin": 1, "salaryMax": 1, "workType": 1, "location": 1}))
#         if not _jobs:
#             print("No jobs in DB yet — run import_postings.py first")
#             return
#         corpus = [j.get("corpus", "") for j in _jobs]
#         _vectorizer = TfidfVectorizer(max_features=15000, stop_words="english", ngram_range=(1, 2), min_df=2, sublinear_tf=True)
#         _tfidf_mat = _vectorizer.fit_transform(corpus)
#         print(f"Corpus ready: {len(_jobs)} jobs, {_tfidf_mat.shape[1]} features")
#     except Exception as e:
#         print(f"Could not connect to MongoDB: {e}")

# def extract_jd_skills(text: str) -> set:
#     lower = text.lower()
#     return {s for s in SKILL_TOKENS if re.search(rf"\b{re.escape(s)}\b", lower)}

# def skill_gap(jd_skills: set, candidate_skills: list) -> dict:
#     have = {s.lower() for s in candidate_skills}
#     return {"present": sorted(jd_skills & have), "missing": sorted(jd_skills - have)}

# def recommend(resume_text: str, candidate_skills: list, top_n: int = 5) -> list:
#     if _vectorizer is None or not _jobs:
#         return []
#     try:
#         resume_vec = _vectorizer.transform([resume_text])
#         scores = cosine_similarity(resume_vec, _tfidf_mat)[0]
#         top_idx = np.argsort(scores)[::-1][:top_n * 3]
#         results = []
#         seen_titles = set()
#         for i in top_idx:
#             job = _jobs[i]
#             title = job.get("title", "").lower()
#             key = re.sub(r"\s+", " ", title).strip()
#             if key in seen_titles: continue
#             seen_titles.add(key)
#             jd_skills = extract_jd_skills(job.get("skillsDesc", "") + " " + job.get("corpus", ""))
#             gap = skill_gap(jd_skills, candidate_skills)
#             results.append({
#                 "jobId": job.get("jobId", ""), "title": job.get("title", ""),
#                 "company": job.get("company", ""), "location": job.get("location", ""),
#                 "workType": job.get("workType", ""), "salaryMin": job.get("salaryMin"),
#                 "salaryMax": job.get("salaryMax"), "matchScore": round(float(scores[i]) * 100, 1),
#                 "skillGap": gap,
#             })
#             if len(results) >= top_n: break
#         return results
#     except Exception as e:
#         print(f"Recommend error: {e}")
#         return []





import gc
import numpy as np
import re
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

_jobs = []
_tfidf_mat = None
_vectorizer = None

SKILL_TOKENS = [
    "python","java","javascript","typescript","react","angular","vue","node","django",
    "flask","fastapi","spring","docker","kubernetes","aws","azure","gcp","mongodb",
    "postgresql","mysql","redis","git","graphql","kafka","terraform","jenkins","ci/cd",
]

def extract_jd_skills(text: str) -> set:
    lower = text.lower()
    return {s for s in SKILL_TOKENS if re.search(rf"\b{re.escape(s)}\b", lower)}

def load_corpus():
    global _jobs, _tfidf_mat, _vectorizer
    mongo_uri = os.environ.get("MONGODB_URI")
    if not mongo_uri:
        print("MONGODB_URI not set — skipping corpus load")
        return
    try:
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
        col = client.ats_db.job_postings
        print("Loading job corpus from MongoDB...")
        raw = list(col.find({}, {"_id": 0, "jobId": 1, "title": 1, "company": 1, "corpus": 1, "skillsDesc": 1, "salaryMin": 1, "salaryMax": 1, "workType": 1, "location": 1}))
        if not raw:
            print("No jobs in DB yet — run import_postings.py first")
            return

        # Truncate long text fields — first ~800 chars carries most of the
        # TF-IDF signal for a job posting.
        corpus = []
        _jobs = []
        for j in raw:
            text_corpus = (j.get("corpus") or "")[:800]
            text_skills = (j.get("skillsDesc") or "")[:400]
            corpus.append(text_corpus)
            # Precompute skill gap inputs ONCE here instead of storing raw
            # text and recomputing on every /recommend request. This is the
            # big memory win: a handful of short skill strings per job
            # instead of ~1200 chars of raw text per job, held for the
            # app's whole lifetime.
            jd_skills = extract_jd_skills(text_corpus + " " + text_skills)
            _jobs.append({
                "jobId": j.get("jobId", ""), "title": j.get("title", ""),
                "company": j.get("company", ""), "location": j.get("location", ""),
                "workType": j.get("workType", ""), "salaryMin": j.get("salaryMin"),
                "salaryMax": j.get("salaryMax"), "jdSkills": sorted(jd_skills),
            })
        del raw
        gc.collect()

        _vectorizer = TfidfVectorizer(
            max_features=8000, stop_words="english", ngram_range=(1, 2),
            min_df=2, sublinear_tf=True, dtype=np.float32,
        )
        _tfidf_mat = _vectorizer.fit_transform(corpus)
        del corpus
        gc.collect()
        print(f"Corpus ready: {len(_jobs)} jobs, {_tfidf_mat.shape[1]} features")
    except Exception as e:
        print(f"Could not connect to MongoDB: {e}")

def skill_gap(jd_skills, candidate_skills: list) -> dict:
    have = {s.lower() for s in candidate_skills}
    jd_set = set(jd_skills)
    return {"present": sorted(jd_set & have), "missing": sorted(jd_set - have)}

def recommend(resume_text: str, candidate_skills: list, top_n: int = 5) -> list:
    if _vectorizer is None or not _jobs:
        return []
    try:
        resume_vec = _vectorizer.transform([resume_text])
        scores = cosine_similarity(resume_vec, _tfidf_mat)[0]
        top_idx = np.argsort(scores)[::-1][:top_n * 3]
        results = []
        seen_titles = set()
        for i in top_idx:
            job = _jobs[i]
            title = job.get("title", "").lower()
            key = re.sub(r"\s+", " ", title).strip()
            if key in seen_titles: continue
            seen_titles.add(key)
            gap = skill_gap(job.get("jdSkills", []), candidate_skills)
            results.append({
                "jobId": job.get("jobId", ""), "title": job.get("title", ""),
                "company": job.get("company", ""), "location": job.get("location", ""),
                "workType": job.get("workType", ""), "salaryMin": job.get("salaryMin"),
                "salaryMax": job.get("salaryMax"), "matchScore": round(float(scores[i]) * 100, 1),
                "skillGap": gap,
            })
            if len(results) >= top_n: break
        return results
    except Exception as e:
        print(f"Recommend error: {e}")
        return []