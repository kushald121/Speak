
import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import assessmentRouter from "./routes/assessment";
import availabilityRouter from "./routes/availability";
import authRouter from "./routes/auth"; // Import the auth router
import { handleGetInstitutions } from "./routes/institutions";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.use("/api/auth", authRouter); // Use the auth router
  app.get("/api/institutions", handleGetInstitutions);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  
  // Assessment and availability routes
  app.use("/api/assessment", assessmentRouter);
  app.use("/api/availability", availabilityRouter);

  return app;
}
