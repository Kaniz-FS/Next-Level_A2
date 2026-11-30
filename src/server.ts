import app from "./app.js";
const PORT = process.env.PORT || 4000;

const startServer = () => {
  try {
    app.listen(PORT, () => {
      console.log(`Example app listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("failed to connect", error);
  }
};
startServer();
