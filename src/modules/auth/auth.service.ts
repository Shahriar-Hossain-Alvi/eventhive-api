import { pool } from "../../config/db";
import type { TErrorSource } from "../../types/app_error.types";
import AppError from "../../utils/app_error";
import type { ILogin, ISignup } from "./auth.interface";
import bcrypt from "bcrypt";

const create_user = async (data: ISignup) => {
  const errors: TErrorSource[] = [];

  //   check if all required fields are present
  if (!data.name) errors.push({ field: "name", message: "Name is required" });
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });

  if (errors.length > 0) throw new AppError(400, "Validation Error", errors);

  //   check if user exists
  const existing_user = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
        `,
    [data.email],
  );

  if (existing_user.rows.length > 0) {
    throw new AppError(409, "Email already registered", [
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
  console.log(data);
  const errors: TErrorSource[] = [];

  //   check if all required fields are present
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });

  if (errors.length > 0) throw new AppError(400, "Validation Error", errors);

  const return_data = {
    token: "",
    user: {
      id: 1,
      name: "Sarah Connor",
      email: "sarah@eventhive.com",
      role: "organizer",
    },
  };
};

export const auth_service = {
  create_user,
  login_user,
};
