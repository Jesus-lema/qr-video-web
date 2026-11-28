import { useEffect, useRef, useState } from "react";

const VIDEO_URL = "/video.mp4";

function getVisitorId() {
  const key = "qr_visitor_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

async function sendStat(eventType) {
  const params = new URLSearchParams(window.location.search);
  const qrTag = params.get("qr") || params.get("ref") || "general";

  try {
    await fetch("/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType,
        visitorId: getVisitorId(),
        qrTag,
      }),
    });
  } catch {
    // No bloquea la reproducción si falla la petición
  }
}

export default function App() {
  const videoRef = useRef(null);
  const playSentRef = useRef(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    sendStat("page_view");

    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.play().catch(() => {});
  }, []);

  const handlePlay = () => {
    if (playSentRef.current) return;
    playSentRef.current = true;
    sendStat("video_play");
  };

  const toggleSound = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !isMuted;
    videoEl.muted = nextMuted;
    setIsMuted(nextMuted);
    videoEl.play().catch(() => {});
  };

  return (
    <main
      style={{
        minHeight: "100dvh",
        margin: 0,
        backgroundColor: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <video
        ref={videoRef}
        src={VIDEO_URL}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="auto"
        controls
        onPlay={handlePlay}
        style={{
          width: "100%",
          maxWidth: "480px",
          maxHeight: "100dvh",
          objectFit: "contain",
        }}
      />

      <button
        type="button"
        onClick={toggleSound}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          padding: "10px 14px",
          borderRadius: "999px",
          border: "none",
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          color: "#000",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {isMuted ? "Activar sonido" : "Silenciar"}
      </button>
    </main>
  );
}