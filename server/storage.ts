import {
  users,
  videos,
  type User,
  type UpsertUser,
  type Video,
  type InsertVideo,
} from "../shared/schema";
import { db } from "./db";
import { eq, desc, like, sql, count } from "drizzle-orm";

export interface PaginatedVideos {
  videos: Video[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllVideos(): Promise<Video[]>;
  getVideosPaginated(page: number, limit: number, category?: string): Promise<PaginatedVideos>;
  getVideo(id: number): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideo(id: number, video: Partial<InsertVideo>): Promise<Video | undefined>;
  deleteVideo(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllVideos(): Promise<Video[]> {
    return await db.select().from(videos).orderBy(desc(videos.createdAt));
  }

  async getVideosPaginated(page: number, limit: number, category?: string): Promise<PaginatedVideos> {
    const offset = (page - 1) * limit;
    
    let query = db.select().from(videos);
    let countQuery = db.select({ count: count() }).from(videos);
    
    if (category && category !== 'All') {
      query = query.where(eq(videos.category, category)) as typeof query;
      countQuery = countQuery.where(eq(videos.category, category)) as typeof countQuery;
    }
    
    const [totalResult] = await countQuery;
    const total = Number(totalResult.count);
    
    const videoResults = await query
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      videos: videoResults,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getVideo(id: number): Promise<Video | undefined> {
    const [video] = await db.select().from(videos).where(eq(videos.id, id));
    return video;
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [newVideo] = await db.insert(videos).values(video).returning();
    return newVideo;
  }

  async updateVideo(id: number, video: Partial<InsertVideo>): Promise<Video | undefined> {
    const [updated] = await db
      .update(videos)
      .set({ ...video, updatedAt: new Date() })
      .where(eq(videos.id, id))
      .returning();
    return updated;
  }

  async deleteVideo(id: number): Promise<boolean> {
    const result = await db.delete(videos).where(eq(videos.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
