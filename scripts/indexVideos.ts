import { Client } from "@replit/object-storage";
import { db } from "../server/db";
import { videos } from "../shared/schema";
import { eq } from "drizzle-orm";

const objectStorageClient = new Client();

const categories = [
  "Entertainment",
  "Sports",
  "Fails",
  "Animals",
  "Stunts",
  "Extreme Sports",
  "Comedy",
  "Amazing",
  "Viral"
];

function getRandomCategory(): string {
  return categories[Math.floor(Math.random() * categories.length)];
}

function formatTitle(filename: string): string {
  return filename.replace(".mp4", "").replace(/-/g, " ").replace(/_/g, " ");
}

function generateDescription(title: string): string {
  return `Watch this incredible ${title.toLowerCase()} video!`;
}

async function indexVideos() {
  console.log("Starting video indexing...");
  
  try {
    const result = await objectStorageClient.list();
    
    if (!result.ok || !result.value) {
      console.error("Failed to list objects from storage");
      return;
    }
    
    const videoFiles = result.value.filter(obj => obj.name.endsWith(".mp4"));
    console.log(`Found ${videoFiles.length} videos in Object Storage`);
    
    const existingVideos = await db.select().from(videos);
    const existingFilenames = new Set(existingVideos.map(v => v.filename));
    
    let added = 0;
    let skipped = 0;
    
    for (const file of videoFiles) {
      const filename = file.name;
      
      if (existingFilenames.has(filename)) {
        skipped++;
        continue;
      }
      
      const title = formatTitle(filename);
      const description = generateDescription(title);
      const category = getRandomCategory();
      const src = `/videos/${encodeURIComponent(filename)}`;
      
      await db.insert(videos).values({
        title,
        description,
        filename,
        src,
        category,
      });
      
      added++;
      
      if (added % 50 === 0) {
        console.log(`Progress: ${added} videos added...`);
      }
    }
    
    console.log(`\nIndexing complete!`);
    console.log(`- Added: ${added} new videos`);
    console.log(`- Skipped: ${skipped} existing videos`);
    console.log(`- Total in database: ${existingVideos.length + added}`);
    
  } catch (error) {
    console.error("Error indexing videos:", error);
  }
  
  process.exit(0);
}

indexVideos();
