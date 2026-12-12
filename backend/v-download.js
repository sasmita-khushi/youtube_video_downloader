
import path from "node:path";
import { mkdir, unlink } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffmpegPath from "ffmpeg-static";
import { Quality, Ytdl } from "@distube/ytdl-core";

const run = promisify(execFile);

export default async function downloadVideo(url) {
  const yt = new Ytdl();

  // Directory where downloaded videos will be saved
  const downloadDir = path.resolve("public", "downloads");

  await mkdir(downloadDir, { recursive: true });

  let videoPath;
  let audioPath;
  let finalPath;

  try {
    // Get YouTube video information
    const info = await yt.getInfo(url);

    const title = info.videoDetails.title;
    const videoId = info.videoDetails.id;

    console.log("Video ID:", videoId);
    console.log("Video title:", title);

    // Three different file paths
    videoPath = path.join(
      downloadDir,
      `${videoId}-video.mp4`,
    );

    audioPath = path.join(
      downloadDir,
      `${videoId}-audio.webm`,
    );

    finalPath = path.join(
      downloadDir,
      `${videoId}.mp4`,
    );

    // Download video and audio simultaneously
    await Promise.all([
      pipeline(
        yt.download(info, {
          quality: Quality.HighestVideo,
          filter: {
            hasVideo: true,
            hasAudio: false,
          },
        }),
        createWriteStream(videoPath),
      ),

      pipeline(
        yt.download(info, {
          quality: Quality.HighestAudio,
          filter: {
            hasAudio: true,
            hasVideo: false,
          },
        }),
        createWriteStream(audioPath),
      ),
    ]);

    console.log("Video and audio downloaded successfully");

    // Merge video and audio using FFmpeg
    await run(ffmpegPath, [
      "-y",
      "-i", videoPath,
      "-i", audioPath,
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      finalPath,
    ]);

    console.log("Video and audio merged successfully");

    return finalPath;

  } catch (error) {
    console.error("Download failed:", error.message);
    throw error;

  } finally {
    // Delete temporary files whether merging succeeds or fails
    const tempFiles = [videoPath, audioPath];

    await Promise.all(
      tempFiles
        .filter(Boolean)
        .map((file) =>
          unlink(file).catch(() => {}),
        ),
    );
  }
}
