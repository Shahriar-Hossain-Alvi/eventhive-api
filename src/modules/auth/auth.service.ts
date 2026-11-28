import { pool } from "../../config/db";
import config from "../../config/env";
import type { TErrorSource } from "../../types/app_error.types";
import type { IUserResponse } from "../../types/User.type";
import AppError from "../../utils/app_error";
import type { ILogin, ISignup } from "./auth.interface";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

const create_user = async (data: ISignup) => {
  const errors: TErrorSource[] = [];

  //   check if all required fields are present
  if (!data.name) errors.push({ field: "name", message: "Name is required" });
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });

  if (errors.length > 0) throw new AppError(400, "validation failure", errors);

  //   check if user exists
  const existing_user = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
        `,
    [data.email],
  );

  if (existing_user.rows.length > 0) {
    throw new AppError(409, "email already registered", [
      { field: "email", message: "User already exists" },
    ]);
  }

  // hash password
  const hashed_password = await bcrypt.hash(data.password, 10);

  //   Store user to db
  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee')) 
      RETURNING *
    `,
    [data.name, data.email, hashed_password, data.role],
  );

  delete result.rows[0].password;
  console.log(result.rows[0]);
  return result.rows[0];
};

const login_user = async (data: ILogin) => {
  const errors: TErrorSource[] = [];

  //   check if all required fields are present
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });

  if (errors.length > 0) throw new AppError(400, "validation failure", errors);

  // Check if user exists
  const existing_user = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
        `,
    [data.email],
  );

  if (existing_user.rows.length === 0) {
    throw new AppError(401, "invalid email or password", [
      { field: "email", message: "Invalid Credentials" },
    ]);
  }

  // Match passwords
  const match_password = await bcrypt.compare(
    data.password,
    existing_user.rows[0].password,
  );

  if (!match_password) {
    throw new AppError(401, "invalid email or password", [
      { field: "password", message: "Invalid Credentials" },
    ]);
  }

  // Generate Access Token
  const jwt_payload = {
    id: existing_user.rows[0].id,
    role: existing_user.rows[0].role,
  };

  const access_token: string = jwt.sign(
    jwt_payload,
    config.jwt_secret,
    { expiresIn: config.jwt_expires_in } as SignOptions,
  );

  const user_data: IUserResponse = {
    id: existing_user.rows[0].id,
    name: existing_user.rows[0].name,
    email: existing_user.rows[0].email,
    role: existing_user.rows[0].role,
  }

  const return_data = {
    token: access_token,
    user: user_data
  };

  return return_data;
};

export const auth_service = {
  create_user,
  login_user,
};
