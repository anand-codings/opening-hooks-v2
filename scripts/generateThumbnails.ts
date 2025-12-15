import { Client } from "@replit/object-storage";
import { db } from "../server/db";
import { videos } from "../shared/schema";
import { eq, isNull } from "drizzle-orm";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const objectStorageClient = new Client();
const TEMP_DIR = "/tmp/thumbnails";

async function generateThumbnails() {
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
  }

  const allVideos = await db.select().from(videos).where(isNull(videos.thumbnailUrl));
  console.log(`Found ${allVideos.length} videos without thumbnails`);

  let processed = 0;
  let failed = 0;

  for (const video of allVideos) {
    try {
      if (!video.filename) {
        console.log(`Skipping video ${video.id}: no filename`);
        continue;
      }

      console.log(`Processing ${video.id}: ${video.filename}`);

      const result = await objectStorageClient.downloadAsBytes(video.filename);
      if (!result.ok || !result.value) {
        console.log(`  Failed to download: ${video.filename}`);
        failed++;
        continue;
      }

      const data = Array.isArray(result.value) ? result.value[0] : result.value;
      const videoBuffer = Buffer.from(data);
      
      const videoPath = path.join(TEMP_DIR, `video_${video.id}.mp4`);
      const thumbnailPath = path.join(TEMP_DIR, `thumb_${video.id}.jpg`);
      
      fs.writeFileSync(videoPath, videoBuffer);

      try {
        execSync(
          `ffmpeg -y -i "${videoPath}" -ss 00:00:00.5 -vframes 1 -vf "scale=360:-1" -q:v 2 "${thumbnailPath}"`,
          { stdio: "pipe", timeout: 30000 }
        );
      } catch (ffmpegError) {
        try {
          execSync(
            `ffmpeg -y -i "${videoPath}" -vframes 1 -vf "scale=360:-1" -q:v 2 "${thumbnailPath}"`,
            { stdio: "pipe", timeout: 30000 }
          );
        } catch (e) {
          console.log(`  FFmpeg failed for ${video.filename}`);
          fs.unlinkSync(videoPath);
          failed++;
          continue;
        }
      }

      if (!fs.existsSync(thumbnailPath)) {
        console.log(`  Thumbnail not created for ${video.filename}`);
        fs.unlinkSync(videoPath);
        failed++;
        continue;
      }

      const thumbnailBuffer = fs.readFileSync(thumbnailPath);
      const thumbnailFilename = `thumbnails/thumb_${video.id}.jpg`;
      
      const uploadResult = await objectStorageClient.uploadFromBytes(thumbnailFilename, thumbnailBuffer);
      if (!uploadResult.ok) {
        console.log(`  Failed to upload thumbnail for ${video.filename}`);
        failed++;
      } else {
        const thumbnailUrl = `/thumbnails/${thumbnailFilename.replace('thumbnails/', '')}`;
        await db.update(videos).set({ thumbnailUrl }).where(eq(videos.id, video.id));
        console.log(`  Created thumbnail: ${thumbnailUrl}`);
        processed++;
      }

      fs.unlinkSync(videoPath);
      fs.unlinkSync(thumbnailPath);

    } catch (error) {
      console.error(`Error processing video ${video.id}:`, error);
      failed++;
    }
  }

  console.log(`\nDone! Processed: ${processed}, Failed: ${failed}`);
}

generateThumbnails().catch(console.error);
