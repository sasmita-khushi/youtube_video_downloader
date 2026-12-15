import express from "express";
import downloadVideo from "./v-download.js";
import fs from "node:fs/promises";
import path from "node:path";
import cors from "cors";
import validateYouTubeUrl from "./valid-url.js";
import { Ytdl } from "@distube/ytdl-core";

const app = express();
const yt = new Ytdl();
const HISTORY_FILE = path.resolve("history.json");
app.use(cors());

async function readHistory() {
  try {
    const data = await fs.readFile(HISTORY_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

const MAX_HISTORY = 10;
async function saveToHistory(entry) {
  const history = await readHistory();
  // Remove existing entry if re-downloaded so it moves to the top
  const filtered = history.filter((item) => item.videoId !== entry.videoId);
  filtered.unshift(entry);
  const trimmed = filtered.slice(0, MAX_HISTORY);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(trimmed, null, 2));
  return filtered;
}

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.get("/history", async (req, res) => {
  const history = await readHistory();
  let changed = false;

  await Promise.all(
    history.map(async (item) => {
      if (!item.title) {
        try {
          const info = await yt.getInfo(item.originalUrl);
          item.title = info.videoDetails.title;
          changed = true;
        } catch (err) {
          console.error("Could not fetch title for", item.videoId, err);
        }
      }
    }),
  );

  if (changed)
    await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
  res.json(history);
});
app.delete("/history", async (req, res) => {
  await fs.writeFile(HISTORY_FILE, "[]");
  res.status(204).end();
});

app.get("/download", validateYouTubeUrl, async (req, res) => {
  try {
    const videoUrl = req.query.url;
    const { filePath: videoFilePath, title } = await downloadVideo(videoUrl);

    // Return the Nginx download URL
    const videoId = path.basename(videoFilePath, ".mp4");
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    const downloadUrl = `http://localhost:8080/downloads/${videoId}.mp4`;

    await saveToHistory({
      videoId,
      originalUrl: videoUrl,
      thumbnailUrl,
      downloadUrl,
      downloadedAt: new Date().toISOString(),
      title,
    });

    res.json({
      message: "Video downloaded successfully",
      thumbnailUrl,
      downloadUrl,
    });
  } catch (error) {
    //  console.error(error);
    res.status(500).json({ message: error.message });
  }
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
