import { Pool } from "pg";
import config from "./env";

export const pool: Pool = new Pool({
  connectionString: config.db_url,
});

const connectDB = async () => {
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS users (
         id SERIAL PRIMARY KEY,
         name VARCHAR(255) NOT NULL,
         email VARCHAR(255) UNIQUE NOT NULL,
         password VARCHAR(255) NOT NULL,
         role VARCHAR(255) NOT NULL DEFAULT 'attendee',
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`,
    );
    console.log("DB Connected");
  } catch (error) {
    console.error(error);
  }
};

export default connectDB;