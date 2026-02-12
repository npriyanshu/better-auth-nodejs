import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import {auth} from "./auth.js";
import { fromNodeHeaders } from "better-auth/node";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL!,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
}));

app.all("/api/auth/{*authPath}", toNodeHandler(auth));
app.use(express.json());

app.get("/api/admin-only", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) return res.status(401).json({ message: "Unauthorized" });
  if (session.user.role !== "ADMIN") return res.status(403).json({ message: "Forbidden" });

  return res.json({ message: "Welcome admin" });
});


app.listen(4000, () => {
    console.log("Server is running on http://localhost:4000");
});
