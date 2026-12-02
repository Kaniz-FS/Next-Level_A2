import express from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route.js";

const app = express();
// middleware
app.use(cors({ origin: "http://localhost:4000/" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello backend");
});

app.use("/api/v1/auth", authRoute);
export default app;
