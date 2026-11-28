import path from 'path';
import dotenv from 'dotenv';
import type { IConfig } from './config.interface';
import type { SignOptions } from 'jsonwebtoken';

const env_path = path.join(process.cwd(), '.env');

dotenv.config({ path: env_path });


const config: IConfig = {
    port: process.env.PORT ? process.env.PORT : '3000',
    db_url: process.env.DATABASE_URL as string,
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in: process.env.JWT_EXPIRES_IN as string
}

export default config;