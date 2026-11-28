import { useEffect, useRef, useState } from "react";

const _k = ["/api/stats", "/video.mp4", "_uid_v1", "page_view", "video_play"];

function _id() {
  try {
    let v = localStorage.getItem(_k[2]);
    if (!v) {
      v = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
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

const SIDE_BG_SVG = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a4da3" />
      <stop offset="55%" stop-color="#063575" />
      <stop offset="100%" stop-color="#031f47" />
    </linearGradient>
    <radialGradient id="globeShade" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#1b74d6" stop-opacity="0.28" />
      <stop offset="75%" stop-color="#072e66" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#021533" stop-opacity="0.65" />
    </radialGradient>
  </defs>
  <rect width="800" height="900" fill="url(#bgGrad)" />
  <circle cx="400" cy="450" r="330" fill="url(#globeShade)" />
  <circle cx="400" cy="450" r="330" fill="none" stroke="#60a5fa" stroke-opacity="0.28" stroke-width="2" />
  <circle cx="400" cy="450" r="356" fill="none" stroke="#93c5fd" stroke-opacity="0.16" stroke-width="1.5" stroke-dasharray="260 70 140 90" />
  <circle cx="400" cy="450" r="245" fill="none" stroke="#38bdf8" stroke-opacity="0.14" stroke-width="1.5" />
  <path d="M 70 450 Q 400 320 730 450" fill="none" stroke="#7dd3fc" stroke-opacity="0.14" stroke-width="1.5" />
  <path d="M 110 610 Q 400 500 690 610" fill="none" stroke="#7dd3fc" stroke-opacity="0.11" stroke-width="1.5" />
</svg>
`);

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
    <main className="_stage">
      <style>{`
        html, body, #root {
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          background: #04224d;
          overflow: hidden;
        }
        ._stage {
          width: 100%;
          height: 100dvh;
          display: flex;
          align-items: stretch;
          justify-content: center;
          position: relative;
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          background: linear-gradient(180deg, #062f69 0%, #031c42 100%);
        }
        ._side {
          flex: 1 1 0;
          height: 100%;
          background-image: url("data:image/svg+xml,${SIDE_BG_SVG}");
          background-size: cover;
          background-position: center;
          box-shadow: inset 0 0 60px rgba(1, 12, 30, 0.55);
        }
        ._center {
          flex: 0 1 460px;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #031736;
          box-shadow: 0 0 40px rgba(0, 0, 0, 0.55);
          position: relative;
          z-index: 2;
        }
        ._vid {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center center;
          display: block;
        }
        ._cta {
          position: fixed;
          bottom: clamp(24px, 6dvh, 54px);
          left: 50%;
          transform: translateX(-50%);
          width: min(88vw, 340px);
          padding: 13px 16px;
          border-radius: 14px;
          border: 2px solid rgba(255, 255, 255, 0.92);
          background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
          color: #ffffff;
          font-weight: 800;
          font-size: 14px;
          line-height: 1.25;
          text-align: center;
          cursor: pointer;
          z-index: 30;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.75);
          animation: _ctaPulse 1.2s infinite;
        }
        @keyframes _ctaPulse {
          0%, 100% { transform: translateX(-50%) scale(1); }
          50% { transform: translateX(-50%) scale(1.04); }
        }
        @media (max-width: 640px) {
          ._side {
            display: none;
          }
          ._center {
            flex: 1 1 100%;
            max-width: 100%;
            box-shadow: none;
          }
        }
      `}</style>

      <div className="_side" aria-hidden="true" />

      <div className="_center">
        <video
          ref={vRef}
          className="_vid"
          src={_k[1]}
          autoPlay
          loop
          playsInline
          preload="auto"
          controls
          onPlay={handlePlay}
          onPause={syncAudio}
          onVolumeChange={syncAudio}
        />
      </div>

      <div className="_side" aria-hidden="true" />

      {alertOn && (
        <button
          type="button"
          className="_cta"
          onClick={(e) => {
            e.stopPropagation();
            triggerPlay();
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