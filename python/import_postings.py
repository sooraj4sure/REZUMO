"""Run once to import postings.csv into MongoDB (takes ~5 min for 123K rows)."""
import pandas as pd
from pymongo import MongoClient, InsertOne
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.environ["MONGODB_URI"]
CSV_PATH  = "../datasets/postings.csv"
BATCH     = 500

def clean_row(row):
    if pd.isna(row["title"]) or pd.isna(row["description"]):
        return None
    return {
        "jobId":       str(row["job_id"]),
        "title":       str(row["title"]).strip(),
        "company":     str(row["company_name"]) if not pd.isna(row.get("company_name","")) else "",
        "description": str(row["description"])[:3000],
        "skillsDesc":  str(row["skills_desc"]) if not pd.isna(row.get("skills_desc","")) else "",
        "salaryMin":   None if pd.isna(row.get("min_salary")) else float(row["min_salary"]),
        "salaryMax":   None if pd.isna(row.get("max_salary")) else float(row["max_salary"]),
        "workType":    str(row.get("formatted_work_type","")) if not pd.isna(row.get("formatted_work_type","")) else "",
        "location":    str(row.get("location","")) if not pd.isna(row.get("location","")) else "",
        "corpus":      f"{row['title']} {row['description']} {row.get('skills_desc','') or ''}",
    }

def main():
    client = MongoClient(MONGO_URI)
    col = client.ats_db.job_postings
    col.create_index("jobId", unique=True)
    df = pd.read_csv(CSV_PATH).head(25000)
    total = 0; ops = []
    for _, row in df.iterrows():
        doc = clean_row(row)
        if doc: ops.append(InsertOne(doc))
        if len(ops) >= BATCH:
            try:
                col.bulk_write(ops, ordered=False)
                total += len(ops)
                print(f"Inserted {total} docs...")
            except: pass
            ops = []
    if ops:
        try: col.bulk_write(ops, ordered=False); total += len(ops)
        except: pass
    print(f"Done. Total: {total} job postings imported.")

if __name__ == "__main__":
    main()
