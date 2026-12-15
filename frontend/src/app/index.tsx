import { useState, useEffect } from "react";

interface HistoryItem {
  videoId: string;
  originalUrl: string;
  thumbnailUrl: string;
  downloadUrl: string;
  downloadedAt: string;
  title?: string;
}

export default function Index() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:3000/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.error("Failed to read clipboard:", err);
    }
  };

  const handleCopy = async (item: HistoryItem) => {
    try {
      await navigator.clipboard.writeText(item.originalUrl);
      setCopiedId(item.videoId);
      setTimeout(() => setCopiedId(null), 1500);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Clear all download history?")) return;
    try {
      const res = await fetch("http://localhost:3000/history", {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to clear history");
      setHistory([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear history");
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

      // Refresh the thumbnail gallery
      await fetchHistory();
      setUrl("");
      // Trigger file download
      window.location.href = data.downloadUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && url.trim() && !loading) handleDownload();
  };

  const canDownload = url.trim().length > 0 && !loading;

  return (
    <div className="min-h-screen w-full bg-[#eef1f6] px-4 py-10">
      <div className="mx-auto w-full max-w-6xl rounded-2xl border border-gray-200/80  p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#111827]">
          Download a YouTube video
        </h1>
        <p className="mt-2 text-base text-gray-500">
          Paste a link and save the video.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="https://youtu.be/..."
            aria-label="YouTube video URL"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 outline-none transition placeholder:text-gray-400 focus:border-[#e5534b] focus:ring-4 focus:ring-[#e5534b]/15"
          />

          <button
            type="button"
            onClick={handlePaste}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 font-medium text-gray-800 transition-colors hover:bg-gray-50 active:bg-gray-100 cursor-pointer"
          >
            Paste
          </button>

          <button
            type="button"
            disabled={!canDownload}
            onClick={handleDownload}
            className={`rounded-xl px-6 py-3 font-medium text-white transition-colors ${
              canDownload
                ? "cursor-pointer bg-[#e5534b] hover:bg-[#d6453d] active:bg-[#c43d36]"
                : "cursor-not-allowed bg-[#f2a09a]"
            }`}
          >
            {loading ? "Downloading…" : "Get video"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {history.length > 0 && (
          <div className="mt-8 border-t border-gray-100 pt-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-gray-500">
                Download History ({history.length})
              </h2>
              <button
                type="button"
                onClick={handleClearAll}
                className="cursor-pointer text-sm font-medium text-red-500 hover:text-red-600"
              >
                Clear all
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 overflow-y-auto max-h-[500px]">
              {history.map((item) => (
                <div key={item.videoId} className="flex min-w-0 flex-col gap-2">
                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-video overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={`Thumbnail for ${item.title ?? item.videoId}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`;
                      }}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </a>

                  <h4
                    title={item.title}
                    className="line-clamp-2 min-h-[2rem] text-xs font-medium leading-4 text-[#111827]"
                  >
                    {item.title || "Untitled video"}
                  </h4>

                  <div className="flex items-center gap-2">
                    <span
                      title={item.originalUrl}
                      className="flex-1 truncate text-xs text-gray-500"
                    >
                      {item.originalUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="shrink-0 cursor-pointer text-xs font-medium text-gray-600 hover:text-gray-900"
                    >
                      {copiedId === item.videoId ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
