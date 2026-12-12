
export default function validateYouTubeUrl(req, res, next) {
  const videoUrl = req.query.url;

  if (!videoUrl || typeof videoUrl !== "string") {
    return res.status(400).json({
      success: false,
      message: "Please provide a YouTube URL.",
    });
  }

  try {
    const parsedUrl = new URL(videoUrl);

    const allowedHosts = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtu.be",
      "www.youtu.be",
    ];

    if (!allowedHosts.includes(parsedUrl.hostname)) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL.",
      });
    }

    let videoId;

    if (parsedUrl.hostname.includes("youtu.be")) {
      videoId = parsedUrl.pathname.slice(1);
    } else if (parsedUrl.pathname === "/watch") {
      videoId = parsedUrl.searchParams.get("v");
    } else {
      const match = parsedUrl.pathname.match(
        /^\/(shorts|embed)\/([^/]+)/
      );
      videoId = match?.[2];
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube video URL.",
      });
    }

    next();
  } catch {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid URL.",
    });
  }
};


