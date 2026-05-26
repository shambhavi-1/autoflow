import sqlite3
db_path = 'C:/Users/shamb/AppData/Local/Temp/autoflow/autoflow.db'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check existing columns
cursor.execute("PRAGMA table_info(conversations)")
columns = [col[1] for col in cursor.fetchall()]

if 'status' not in columns:
    print("Adding 'status' column to 'conversations'")
    cursor.execute("ALTER TABLE conversations ADD COLUMN status VARCHAR(30) DEFAULT 'active'")

if 'automation_id' not in columns:
    print("Adding 'automation_id' column to 'conversations'")
    cursor.execute("ALTER TABLE conversations ADD COLUMN automation_id VARCHAR(36)")

conn.commit()
conn.close()
print("Migration completed successfully.")
