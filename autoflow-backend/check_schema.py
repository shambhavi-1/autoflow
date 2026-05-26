import sqlite3
db_path = 'C:/Users/shamb/AppData/Local/Temp/autoflow/autoflow.db'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()
cursor.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name='conversations'")
row = cursor.fetchone()
if row:
    print(row[0])
else:
    print("Table 'conversations' not found")
conn.close()
