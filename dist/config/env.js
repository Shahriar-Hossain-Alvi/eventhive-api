import path from 'path';
import dotenv from 'dotenv';
const env_path = path.join(process.cwd(), '.env');
dotenv.config({ path: env_path });
const config = {
    port: process.env.PORT ? process.env.PORT : '3000',
    db_url: process.env.DATABASE_URL,
    jwt_secret: process.env.JWT_SECRET,
    jwt_expires_in: process.env.JWT_EXPIRES_IN
};
export default config;
//# sourceMappingURL=env.js.map