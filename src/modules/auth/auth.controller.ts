import { RequestHandler } from "express";
import { passHelpers } from "../../utils/passHelper.js";
import { pool } from "../../db/index.js";

const userRegistration: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password, role = "attendee" } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Validation Failure",
        data: null,
      });
      return;
    }

    // Validate role
    if (!["attendee", "organizer"].includes(role)) {
      res.status(400).json({
        success: false,
        message: "Invalid role",
        data: null,
      });
      return;
    }

    const hashPassword = await passHelpers.hashPassword(password);
    const result = await pool.query(
      `
  INSERT INTO users(name, email, password,role)
  VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at, updated_at
  `,
      [name, email, hashPassword, role],
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Email already registered",
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
};
export const authController = {
  userRegistration,
};
