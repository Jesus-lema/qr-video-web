import { useEffect, useRef, useState } from "react";

const _k = ["/api/stats", "/video.mp4", "_uid_v1", "page_view", "video_play"];

function _id() {
  try {
    let v = localStorage.getItem(_k[2]);
    if (!v) {
      v = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(_k[2], v);
    }
    return v;
  } catch {
    return "x";
  }
}

function _log(ev) {
  try {
    const p = new URLSearchParams(window.location.search);
    const tag = p.get("qr") || p.get("ref") || "direct";
    fetch(_k[0], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: ev, visitorId: _id(), qrTag: tag }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export default function App() {
  const vRef = useRef(null);
  const sentRef = useRef(false);
  const [alertOn, setAlertOn] = useState(true);

  const syncAudio = () => {
    const el = vRef.current;
    if (!el) return;
    const active = !el.paused && !el.muted;
    if (active) {
      el.volume = 1;
    }
    setAlertOn(!active);
  };

  const triggerPlay = () => {
    const el = vRef.current;
    if (!el) return;
    el.muted = false;
    el.volume = 1;
    el.play().then(syncAudio).catch(() => setAlertOn(true));
  };

  useEffect(() => {
    _log(_k[3]);
    const el = vRef.current;
    if (!el) return;

    el.volume = 1;
    el.muted = false;
    el.play()
      .then(() => setAlertOn(false))
      .catch(() => {
        el.muted = true;
        el.play().catch(() => {});
        setAlertOn(true);
      });

    const checkLoop = setInterval(() => {
      const v = vRef.current;
      if (!v) return;
      if (!v.paused && !v.muted) {
        v.volume = 1;
        setAlertOn(false);
      } else {
        setAlertOn(true);
      }
    }, 2800);

    return () => clearInterval(checkLoop);
  }, []);

  const handlePlay = () => {
    if (!sentRef.current) {
      sentRef.current = true;
      _log(_k[4]);
    }
    syncAudio();
  };

  return (
    <main
      style={{
        width: "100vw",
        height: "100dvh",
        margin: 0,
        padding: 0,
        backgroundColor: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      <style>{`
        @keyframes _beat {
          0%, 100% { transform: translateX(-50%) scale(1); }
          50% { transform: translateX(-50%) scale(1.05); }
        }
      `}</style>

      <div
        style={{
          width: "100%",
          height: "100%",
          maxWidth: "540px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <video
          ref={vRef}
          src={_k[1]}
          autoPlay
          loop
          playsInline
          preload="auto"
          controls
          onPlay={handlePlay}
          onPause={syncAudio}
          onVolumeChange={syncAudio}
          style={{
            width: "100%",
            height: "100%",
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      {alertOn && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerPlay();
          }}
          style={{
            position: "fixed",
            bottom: "clamp(64px, 12vh, 96px)",
            left: "50%",
            width: "min(90vw, 360px)",
            padding: "14px 18px",
            borderRadius: "14px",
            border: "2px solid #ffffff",
            backgroundColor: "#dc2626",
            color: "#ffffff",
            fontWeight: 800,
            fontSize: "15px",
            lineHeight: 1.25,
            textAlign: "center",
            cursor: "pointer",
            zIndex: 30,
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.8)",
            animation: "_beat 1.15s infinite",
          }}
        >
          ▶ ¡DA CLIC EN REPRODUCIR!
          <span style={{ display: "block", fontSize: "12px", fontWeight: 600, marginTop: "3px" }}>
            Sube el volumen al 100% y mira hasta el final
          </span>
        </button>
      )}
    </main>
  );
}