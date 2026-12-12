import { useState } from "react";

export default function Index() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.error("Failed to read clipboard:", err);
    }
  };

  const handleDownload = async () => {
    try {
      setError("");
      setLoading(true);

      const res = await fetch(
        `http://localhost:3000/download?url=${encodeURIComponent(url)}`,
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Download failed");
      }

      // Open the video URL served by Nginx
      window.location.href = data.downloadUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#eef1f6] p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-gray-200/80 p-8 shadow-xs">
        <h1 className="text-3xl font-medium text-[#111827] tracking-tight">
          Download a YouTube video
        </h1>

        <p className="text-gray-500 mt-2 text-base">
          Paste a link, pick a quality, save the file.
        </p>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtu.be/..."
            className="flex-1 rounded-xl border border-gray-200 px-4 py-3"
          />

          <button
            type="button"
            onClick={handlePaste}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 font-medium text-gray-800 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer"
          >
            Paste
          </button>

          <button
            type="button"
            disabled={!url.trim() || loading}
            onClick={handleDownload}
            className={`rounded-xl px-6 py-3 font-medium text-white transition-colors ${
              url.trim()
                ? "bg-[#e5534b] hover:bg-[#d6453d] cursor-pointer"
                : "bg-[#f2a09a] cursor-not-allowed"
            }`}
          >
            {loading ? "Downloading..." : "Get video"}
          </button>
        </div>
      </div>
    </div>
  );
}
