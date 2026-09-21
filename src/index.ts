import express from "express";
import bodyParser from "body-parser";
import router from "./routes/api";
import db from "./utils/database";

async function init() {
  try {
    const result = await db();
    console.log(result);

    const app = express();
    app.use(bodyParser.json());

    const port = 3000;

    app.use("/", (req, res) => {
      res.status(200).json({
        message: "Welcome to Acara API",
        data: null
      });
    });

    app.use("/api", router);

    app.listen(port, () => {
      console.log(`SERVER IS RUNNING ON http://localhost:${port}`);
    });
  } catch (error) {
    console.log(error);
  }
}

init();
