import express from "express";
import downloadVideo from "./v-download.js";
import path from "node:path";
import cors from "cors";
import validateYouTubeUrl from "./valid-url.js";

const app = express();

app.use(cors());

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.get("/download", validateYouTubeUrl, async (req, res) => {
  try {
    const videoUrl = req.query.url;

    //console.log("Video URL:", videoUrl);

    const videoFilePath = await downloadVideo(videoUrl);

    // Return the Nginx download URL
    const videoId = path.basename(videoFilePath, ".mp4");

    res.json({
      message: "Video downloaded successfully",
      downloadUrl: `http://localhost:8080/downloads/${videoId}.mp4`,
    });

  } catch (error) {
  //  console.error(error);
    res.status(500).json({ message: error.message });
  }
});
app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
