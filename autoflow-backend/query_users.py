import sqlite3, os

db_paths = [
    r'D:\college-s\New project\autoflow-backend\autoflow.db',
    r'C:\Users\shamb\AppData\Local\Temp\autoflow\autoflow.db'
]

for db in db_paths:
    if os.path.exists(db):
        print(f'Found DB: {db}')
        conn = sqlite3.connect(db)
        tables = conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        print('Tables:', [t[0] for t in tables])
        for t in tables:
            tname = t[0]
            if 'user' in tname.lower():
                print(f'\nRows in {tname}:')
                rows = conn.execute(f'SELECT * FROM {tname} LIMIT 5').fetchall()
                cols = [d[0] for d in conn.execute(f'PRAGMA table_info({tname})').fetchall()]
                print('Columns:', cols)
                for r in rows:
                    print(' ', r)
        conn.close()
