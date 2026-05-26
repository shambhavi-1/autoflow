import sqlite3
import os
from pathlib import Path

db_path = r"C:\Users\shamb\AppData\Local\Temp\autoflow\autoflow.db"

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    print("Checking for file_metadata column...")
    cursor.execute("PRAGMA table_info(conversations)")
    columns = [col[1] for col in cursor.fetchall()]
    
    if "file_metadata" not in columns:
        print("Adding file_metadata column to conversations table...")
        cursor.execute("ALTER TABLE conversations ADD COLUMN file_metadata JSON")
        conn.commit()
        print("Column added successfully.")
    else:
        print("Column file_metadata already exists.")

except Exception as e:
    print(f"Error: {e}")
finally:
    conn.close()
