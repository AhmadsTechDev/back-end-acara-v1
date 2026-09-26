import express from "express";
import bodyParser from "body-parser";
import router from "./routes/api";
import db from "./utils/database";
import docs from "./docs/route";
import cors from "cors";
import helmet from "helmet";
import { sendResponse } from "./utils/response";
import { CLIENT_HOST } from "./utils/env";

async function init() {
  try {
    const result = await db();
    console.log(result);

    const app = express();
    app.disable("x-powered-by");
    app.use(helmet({ referrerPolicy: { policy: "no-referrer" } }));
    app.use(cors({ origin: CLIENT_HOST }));
    app.use(bodyParser.json({ limit: "20kb" }));

    const port = 3000;

    app.get("/", (req, res) => {
      return sendResponse(res, 200, "Selamat datang di API Acara");
    });

    app.use("/api", router);
    docs(app);

    app.listen(port, () => {
      console.log(`SERVER IS RUNNING ON http://localhost:${port}`);
    });
  } catch (error) {
    console.log(error);
  }
}

init();
