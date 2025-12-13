import { db } from "../server/db";
import { videos } from "../shared/schema";

const videoData = [
  { id: 2, title: "Small Hula Hoop", description: "Check out this fun video of someone spinning a small hula hoop with style!", filename: "Small-Hula-Hoop.mp4", src: "/Small-Hula-Hoop.mp4", category: "Entertainment" },
  { id: 3, title: "Basketball Smash", description: "Watch a powerful dunk that leads to an epic basketball smash!", filename: "Basketball-Smash.mp4", src: "/Basketball-Smash.mp4", category: "Sports" },
  { id: 4, title: "Motorcycle Flip", description: "An exhilarating video of a daring motorcycle flip in mid-air.", filename: "Motorcycle-Flip.mp4", src: "/Motorcycle-Flip.mp4", category: "Extreme Sports" },
  { id: 5, title: "Small Rope", description: "Witness a thrilling rope stunt performed with a small but mighty rope!", filename: "Small-Rope.mp4", src: "/Small-Rope.mp4", category: "Stunts" },
  { id: 6, title: "Rope Swing", description: "A daring attempt at a rope swing that ends in a surprising twist.", filename: "Rope-Swing-Fail.mp4", src: "/Rope-Swing-Fail.mp4", category: "Fails" },
  { id: 7, title: "Kickboxer KO", description: "A powerful knockout punch that leaves the opponent floored!", filename: "Kick-Boxer-KO.mp4", src: "/Kick-Boxer-KO.mp4", category: "Sports" },
];

async function seed() {
  console.log("Starting video seed...");
  
  for (const video of videoData) {
    try {
      await db.insert(videos).values({
        title: video.title,
        description: video.description,
        filename: video.filename,
        src: video.src,
        category: video.category,
      }).onConflictDoNothing();
      console.log(`Added: ${video.title}`);
    } catch (error) {
      console.error(`Error adding ${video.title}:`, error);
    }
  }
  
  console.log("Video seed completed!");
  process.exit(0);
}

seed().catch(console.error);
