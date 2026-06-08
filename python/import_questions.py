"""Run once to import Placement_Interview_Quiz_Questions.csv into MongoDB."""
import pandas as pd
from pymongo import MongoClient, InsertOne
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.environ["MONGODB_URI"]
CSV_PATH  = "../datasets/Placement_Interview_Quiz_Questions.csv"

def main():
    client = MongoClient(MONGO_URI)
    col = client.ats_db.questions
    col.create_index("csvId", unique=True)
    col.create_index([("section", 1), ("difficulty", 1), ("topic", 1)])

    df = pd.read_csv(CSV_PATH)
    ops = []
    skip = 0

    for _, row in df.iterrows():
        if pd.isna(row["question"]) or pd.isna(row["answer"]):
            skip += 1; continue
        options = [str(row[c]) if not pd.isna(row[c]) else "" for c in ["A","B","C","D"]]
        ops.append(InsertOne({
            "csvId":      str(row["id"]),
            "section":    str(row["section"]).strip(),
            "difficulty": str(row["difficulty"]).strip(),
            "topic":      str(row["topic"]).strip() if not pd.isna(row["topic"]) else "",
            "question":   str(row["question"]).strip(),
            "options":    options,
            "answer":     str(row["answer"]).strip(),
            "answerIdx":  ord(str(row["answer"]).strip()) - ord("A"),
            "usageCount": 0,
        }))

    if ops:
        result = col.bulk_write(ops, ordered=False)
        print(f"Inserted: {result.inserted_count}, Skipped: {skip}")
    else:
        print("No data found")

if __name__ == "__main__":
    main()
