import { RequestHandler } from "express";
import { authService } from "./auth.service.js";

const userRegistration: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password, role = "attendee" } = req.body;

    //  validation
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Validation Failure",
        data: null,
      });
      return;
    }

    if (!["attendee", "organizer"].includes(role)) {
      res.status(400).json({
        success: false,
        message: "Invalid role",
        data: null,
      });
      return;
    }

    //  new register
    const newUser = await authService.registerUser(name, email, password, role);

    if (!newUser) {
      res.status(409).json({
        success: false,
        message: "Email already registered",
        data: null,
      });
      return;
    }

    //  response
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};

const userLogin: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // validation
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
        data: null,
      });
      return;
    }

    // login
    const result = await authService.loginUser(email, password);

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
        data: null,
      });
      return;
    }

    // response
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  userRegistration,
  userLogin,
};
