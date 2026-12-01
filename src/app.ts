import express from "express";
import cors from "cors";
const app = express();
// middleware
app.use(cors({ origin: "http://localhost:4000/" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello backend");
});

export default app;
