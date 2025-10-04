import fs from "fs";
import ytdl from "ytdl-core";

// Replace this with the video URL
const videoURL = "https://youtu.be/Qfd00VQ2W1Y?si=v4PGAzK-WTFlpuDn";

// Download video
ytdl(videoURL, { quality: "highest" })
  .pipe(fs.createWriteStream("videoPart2.mp4"))
  .on("finish", () => {
    console.log("✅ Download complete: videoPart2.mp4");
  });
