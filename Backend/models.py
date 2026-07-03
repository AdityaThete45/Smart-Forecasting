from db import get_db

conn = get_db()

# Users table
conn.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
)
""")

# Startups table (all fields)
conn.execute("""
CREATE TABLE IF NOT EXISTS startups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    sector TEXT,
    year INTEGER,
    team_size INTEGER,
    funding INTEGER,
    revenue INTEGER,
    burn_rate INTEGER,
    growth_rate REAL,
    mau INTEGER,
    cac REAL,
    retention REAL
)
""")

conn.commit()
conn.close()

print("Database created successfully")
