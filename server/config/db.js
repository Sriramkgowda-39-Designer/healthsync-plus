import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export const connectDB = async () => {
  try {
    await pool.connect();
    console.log("PostgreSQL Connected ✅");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT
      );

      CREATE TABLE IF NOT EXISTS health_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        sleep REAL,
        water REAL,
        steps INTEGER,
        mood TEXT,
        date TEXT
      );

      CREATE TABLE IF NOT EXISTS profiles (
        user_id INTEGER PRIMARY KEY,
        phone TEXT,
        date_of_birth TEXT,
        height TEXT,
        weight TEXT,
        target_weight TEXT,
        target_steps TEXT,
        target_water TEXT,
        target_sleep TEXT
      );

      CREATE TABLE IF NOT EXISTS goals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        title TEXT,
        icon TEXT,
        color TEXT,
        target REAL,
        current REAL,
        unit TEXT,
        deadline TEXT
      );

      CREATE TABLE IF NOT EXISTS water_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        amount INTEGER,
        date TEXT,
        time TEXT
      );

      CREATE TABLE IF NOT EXISTS water_goal (
        user_id INTEGER PRIMARY KEY,
        goal INTEGER DEFAULT 3000
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        title TEXT,
        message TEXT,
        type TEXT,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS achievements (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        key TEXT,
        title TEXT,
        description TEXT,
        emoji TEXT,
        earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, key)
      );
    `);

    console.log("Tables ready ✅");
  } catch (err) {
    console.error("DB Error:", err.message);
    process.exit(1);
  }
};

export const db = pool;
