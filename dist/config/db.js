import { Pool } from "pg";
import config from "./env";
export const pool = new Pool({
    connectionString: config.db_url,
});
const connectDB = async () => {
    try {
        await pool.query(`CREATE TABLE IF NOT EXISTS users (
         id SERIAL PRIMARY KEY,
         name VARCHAR(255) NOT NULL,
         email VARCHAR(255) UNIQUE NOT NULL,
         password VARCHAR(255) NOT NULL,
         role VARCHAR(255) NOT NULL DEFAULT 'attendee' CHECK(role IN ('attendee', 'organizer')),
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(255) NOT NULL,
            date TIMESTAMP NOT NULL,
            location VARCHAR(255) NOT NULL,
            total_seats INTEGER NOT NULL CHECK (total_seats > 0),
            available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
            price DECIMAL(10, 2) NOT NULL CHECK(price >= 0),
            organizer_id INTEGER NOT NULL REFERENCES users(id),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INTEGER NOT NULL REFERENCES users(id),
            tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
            total_price DECIMAL(10, 2) NOT NULL,
            status VARCHAR(255) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`);
        console.log("DB Connected");
    }
    catch (error) {
        console.error(error);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map