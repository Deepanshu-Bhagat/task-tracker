import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import v1Routes from "./routes/v1.routes.js";

const app = express();

app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/v1", v1Routes);

app.use(notFound);
app.use(errorHandler);

export default app;
