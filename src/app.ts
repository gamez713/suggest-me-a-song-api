import express from "express";
import suggestionsRoutes from "./routes/suggestion.routes.js";
import spotifyRoutes from "./routes/spotify.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { isIP } from "node:net";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";

const app = express();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => {
        const cfIp = req.headers["cf-connecting-ip"];

        const ip =
            typeof cfIp === "string" && isIP(cfIp)
                ? cfIp
                : req.socket.remoteAddress || "unknown";

        return ipKeyGenerator(ip, 56);
    },
});

// Middleware
app.use(helmet());
app.use(
    cors({
        origin: ["http://localhost:5173"],
    })
);
app.use(limiter);
app.use(express.json({ limit: "10kb" }));

// Routes
app.get("/", (_req, res) => {
    res.json({
        name: "Suggest Me a Song API",
        status: "running",
        endpoints: {
            search: "/spotify/search?q=Radiohead",
            suggestions: "/suggestions",
        },
    });
});
app.use("/suggestions", suggestionsRoutes);
app.use("/spotify", spotifyRoutes);

// Error handling middleware
app.use(errorHandler);

export default app;
