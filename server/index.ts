import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { registerRoutes } from "./routes";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

(async () => {
  const server = await registerRoutes(app);
  
  if (process.env.NODE_ENV === "production") {
    const distPath = path.join(__dirname, "../dist");
    app.use(express.static(distPath));
    // Catch-all for SPA routing, but exclude API and media routes
    app.get("*", (req, res, next) => {
      // Skip if it's an API, thumbnail, or video route (these are handled by registerRoutes)
      if (req.path.startsWith('/api') || req.path.startsWith('/thumbnails') || req.path.startsWith('/videos')) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  
  const PORT = process.env.PORT || 3001;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})();
