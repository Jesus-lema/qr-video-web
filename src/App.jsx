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
  const [needsTap, setNeedsTap] = useState(true);

  const startWithMaxSound = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = false;
    videoEl.volume = 1; // Volumen al máximo (100%)
    videoEl.play().catch(() => {});
    setNeedsTap(false);
  };

  useEffect(() => {
    sendStat("page_view");

    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.volume = 1;
    videoEl.muted = false;

    videoEl
      .play()
      .then(() => {
        // Si el navegador permitió reproducir directamente con sonido
        setNeedsTap(false);
      })
      .catch(() => {
        // Si el navegador bloqueó el audio inicial, arranca en silencio para que se vea movimiento
        videoEl.muted = true;
        videoEl.play().catch(() => {});
        setNeedsTap(true);
      });

    // Cualquier toque o clic en la pantalla activa sonido al 100% y reproduce
    const handleFirstInteraction = () => {
      startWithMaxSound();
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
    };
  }, []);

  const handlePlay = () => {
    if (!playSentRef.current) {
      playSentRef.current = true;
      sendStat("video_play");
    }
    if (videoRef.current && !videoRef.current.muted) {
      videoRef.current.volume = 1;
      setNeedsTap(false);
    }
  };

  const handleVolumeChange = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (!videoEl.muted) {
      videoEl.volume = 1;
      setNeedsTap(false);
    }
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
        loop
        playsInline
        preload="auto"
        controls
        onPlay={handlePlay}
        onVolumeChange={handleVolumeChange}
        style={{
          width: "100%",
          maxWidth: "480px",
          maxHeight: "100dvh",
          objectFit: "contain",
        }}
      />

      {needsTap && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            startWithMaxSound();
          }}
          style={{
            position: "fixed",
            bottom: "76px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "14px 22px",
            borderRadius: "999px",
            border: "2px solid #fff",
            backgroundColor: "#e11d48",
            color: "#fff",
            fontSize: "16px",
            fontWeight: 700,
            boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
            cursor: "pointer",
            zIndex: 10,
            whiteSpace: "nowrap",
          }}
        >
          ▶ Reproducir con sonido
        </button>
      )}
    </main>
  );
}