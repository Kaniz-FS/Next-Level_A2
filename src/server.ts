import app from "./app.js";
import { initDB, pool } from "./db/index.js";
import config from "./config/index.js";

const startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected successfully on:", time.rows[0].now);

    await initDB();

    app.listen(config.port, () => {
      console.log(`Server is running on port: ${config.port}`);
    });
  } catch (error) {
    console.error("failed to connect", error);
  }
};
startServer();
