
import "dotenv/config";
import express from "express";
import cors from "cors";
import jwt from 'jsonwebtoken';
import { handleDemo } from "./routes/demo";
import assessmentRouter from "./routes/assessment";
import bookingRouter from "./routes/booking"; // Import the booking router
import authRouter from "./routes/auth"; // Import the auth router
import { handleGetInstitutions } from "./routes/institutions";
import { handleGetUserProfile } from "./routes/user";
import { Request, Response, NextFunction } from 'express';

// Define a custom interface for the request object
interface AuthenticatedRequest extends Request {
  user?: any; // You can define a more specific type for the user object
}

// JWT Authentication Middleware
const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token == null) {
    return res.sendStatus(401); // if there isn't any token
  }

  jwt.verify(token, process.env.JWT_SECRET as string, (err: any, user: any) => {
    if (err) {
      return res.sendStatus(403); // if the token is no longer valid
    }
    req.user = user;
    next(); // move on to the next middleware
  });
};

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.use("/api/auth", authRouter); // Use the auth router
  app.get("/api/institutions", handleGetInstitutions);
  app.use("/api/assessment", assessmentRouter);
  app.use("/api/booking", bookingRouter); // Use the booking router

  // Protected routes
  app.get("/api/user/profile", authenticateToken, handleGetUserProfile);

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
