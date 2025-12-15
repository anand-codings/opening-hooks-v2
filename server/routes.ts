import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";
import { Client } from "@replit/object-storage";
import { generateVideoDescription, generateVideoUseCases, improveVideoTitle } from "./aiService";

const objectStorageClient = new Client();

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  // Serve thumbnails from Object Storage
  app.get('/thumbnails/:filename', async (req, res) => {
    try {
      const filename = `thumbnails/${decodeURIComponent(req.params.filename)}`;
      const result = await objectStorageClient.downloadAsBytes(filename);
      
      if (!result.ok || !result.value) {
        return res.status(404).json({ error: "Thumbnail not found" });
      }
      
      const data = Array.isArray(result.value) ? result.value[0] : result.value;
      const buffer = Buffer.from(data);
      
      res.set({
        'Content-Type': 'image/jpeg',
        'Content-Length': buffer.length,
        'Cache-Control': 'public, max-age=604800',
      });
      res.send(buffer);
    } catch (error) {
      console.error("Error serving thumbnail:", error);
      res.status(500).json({ error: "Failed to serve thumbnail" });
    }
  });

  // Serve videos from Object Storage with range request support
  app.get('/videos/:filename', async (req, res) => {
    try {
      const filename = decodeURIComponent(req.params.filename);
      const result = await objectStorageClient.downloadAsBytes(filename);
      
      if (!result.ok || !result.value) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      const data = Array.isArray(result.value) ? result.value[0] : result.value;
      const buffer = Buffer.from(data);
      const fileSize = buffer.length;
      
      const range = req.headers.range;
      
      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunkSize = end - start + 1;
        
        res.status(206);
        res.set({
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize,
          'Content-Type': 'video/mp4',
          'Cache-Control': 'public, max-age=86400',
        });
        
        res.send(buffer.slice(start, end + 1));
      } else {
        res.set({
          'Content-Type': 'video/mp4',
          'Content-Length': fileSize,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=86400',
        });
        res.send(buffer);
      }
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

  // AI API - Generate description
  app.post('/api/admin/ai/generate-description', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, category } = req.body;
      if (!title || !category) {
        return res.status(400).json({ message: "Title and category are required" });
      }
      const description = await generateVideoDescription(title, category);
      res.json({ description });
    } catch (error) {
      console.error("Error generating description:", error);
      res.status(500).json({ message: "Failed to generate description" });
    }
  });

  // AI API - Generate use cases
  app.post('/api/admin/ai/generate-use-cases', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, description, category } = req.body;
      if (!title || !category) {
        return res.status(400).json({ message: "Title and category are required" });
      }
      const useCases = await generateVideoUseCases(title, description || "", category);
      res.json(useCases);
    } catch (error) {
      console.error("Error generating use cases:", error);
      res.status(500).json({ message: "Failed to generate use cases" });
    }
  });

  // AI API - Improve title
  app.post('/api/admin/ai/improve-title', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, category } = req.body;
      if (!title || !category) {
        return res.status(400).json({ message: "Title and category are required" });
      }
      const suggestions = await improveVideoTitle(title, category);
      res.json({ suggestions });
    } catch (error) {
      console.error("Error improving title:", error);
      res.status(500).json({ message: "Failed to improve title" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
