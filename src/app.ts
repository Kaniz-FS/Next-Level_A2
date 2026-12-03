import express from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route.js";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import { eventRoute } from "./modules/event/event.route.js";

const app = express();
// middleware
app.use(cors({ origin: "http://localhost:4000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello backend");
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);

// global error handler
app.use(globalErrorHandler);
export default app;
