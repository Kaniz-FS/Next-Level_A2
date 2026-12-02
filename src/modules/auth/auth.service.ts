import { pool } from "../../db/index.js";
import { passHelpers } from "../../utils/passHelper.js";
import config from "../../config/index.js";
import jwt from "jsonwebtoken";

// register 
const registerUser = async (
  name: string,
  email: string,
  password: string,
  role: string,
) => {
  const hashedPassword = await passHelpers.hashPassword(password);

  try {
    const result = await pool.query(
      `
      INSERT INTO users(name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
      `,
      [name, email, hashedPassword, role],
    );

    return result.rows[0];
  } catch (error: any) {
    if (error.code === "23505") {
      return null;
    }

    throw error;
  }
};

// login 
const loginUser = async (email: string, password: string) => {
  const result = await pool.query(
    `
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
    `,
    [email],
  );

  const user = result.rows[0];

  if (!user) {
    return null;
  }

  const passwordMatched = await passHelpers.compareHash(
    password,
    user.password,
  );

  if (!passwordMatched) {
    return null;
  }

  // generate JWT token
  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret as string, {
    expiresIn: config.jwt_expires_in as jwt.SignOptions["expiresIn"],
  });

  return {
    token: accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  registerUser,
  loginUser,
};
