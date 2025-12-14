import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";
import { Client } from "@replit/object-storage";

const objectStorageClient = new Client();

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  // Serve videos from Object Storage
  app.get('/videos/:filename', async (req, res) => {
    try {
      const filename = decodeURIComponent(req.params.filename);
      const result = await objectStorageClient.downloadAsBytes(filename);
      
      if (!result.ok || !result.value) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      res.set({
        'Content-Type': 'video/mp4',
        'Cache-Control': 'public, max-age=86400',
        'Accept-Ranges': 'bytes',
      });
      
      const data = Array.isArray(result.value) ? result.value[0] : result.value;
      const buffer = Buffer.from(data);
      res.send(buffer);
    } catch (error) {
      console.error("Error serving video:", error);
      res.status(500).json({ error: "Failed to serve video" });
    }
  });

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Public API - Get all videos (paginated)
  app.get('/api/videos', async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 12;
      const category = req.query.category as string;
      
      const result = await storage.getVideosPaginated(page, limit, category);
      res.json(result);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  // Public API - Get single video
  app.get('/api/videos/:id', async (req, res) => {
    try {
      const video = await storage.getVideo(parseInt(req.params.id));
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error fetching video:", error);
      res.status(500).json({ message: "Failed to fetch video" });
    }
  });

  // Admin API - Create video
  app.post('/api/admin/videos', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const video = await storage.createVideo(req.body);
      res.status(201).json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      res.status(500).json({ message: "Failed to create video" });
    }
  });

  // Admin API - Update video
  app.put('/api/admin/videos/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const video = await storage.updateVideo(parseInt(req.params.id), req.body);
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error updating video:", error);
      res.status(500).json({ message: "Failed to update video" });
    }
  });

  // Admin API - Delete video
  app.delete('/api/admin/videos/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteVideo(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Video not found" });
      }
      res.json({ message: "Video deleted successfully" });
    } catch (error) {
      console.error("Error deleting video:", error);
      res.status(500).json({ message: "Failed to delete video" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
