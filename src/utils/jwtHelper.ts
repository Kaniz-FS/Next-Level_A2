import jwt from "jsonwebtoken";
import config from "../config/index.js";

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret as string);
};

export const jwtHelper = { verifyToken };
