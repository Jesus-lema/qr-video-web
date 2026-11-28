import { useEffect, useRef, useState } from "react";

const _k = ["/api/stats", "_uid_v1", "page_view", "video_play", "video_end"];

// Secuencia y pestañas: Video 1 -> Video 2 -> Imagen
// Opcional: puedes agregar poster: "/portada1.jpg" si deseas una imagen fija de portada
const MEDIA_SEQUENCE = [
  { id: "v1", type: "video", src: "/video.mp4", poster: "", label: "Video 1" },
  { id: "v2", type: "video", src: "/video2.mp4", poster: "", label: "Video 2" },
  { id: "img1", type: "image", src: "/imagen.png", label: "Imagen" },
];

function _id() {
  try {
    let v = localStorage.getItem(_k[1]);
    if (!v) {
      v = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(_k[1], v);
    }
    return v;
  } catch {
    return "x";
  }
}

function _log(ev, extra = "") {
  try {
    const p = new URLSearchParams(window.location.search);
    const tag = p.get("qr") || p.get("ref") || "direct";
    fetch(_k[0], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: ev,
        visitorId: _id(),
        qrTag: tag,
        item: extra,
      }),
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
  const sentPlaysRef = useRef(new Set());
  const unlockedRef = useRef(false);

  const [idx, setIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(false);

  const current = MEDIA_SEQUENCE[idx] || MEDIA_SEQUENCE[0];
  const isVideo = current.type === "video";

  useEffect(() => {
    _log(_k[2], current.id);
  }, []);

  useEffect(() => {
    const el = vRef.current;
    if (!isVideo || !el) return;

    el.pause();
    el.muted = false;
    el.volume = 1;

    if (unlockedRef.current) {
      el.currentTime = 0;
      el.play()
        .then(() => {
          el.muted = false;
          el.volume = 1;
        })
        .catch(() => {});
    }
  }, [idx, isVideo]);

  // Fuerza al navegador móvil a renderizar el primer fotograma como portada visible
  const handleLoadedData = () => {
    const el = vRef.current;
    if (!el || unlockedRef.current) return;
    try {
      if (el.currentTime < 0.05) {
        el.currentTime = 0.05;
      }
    } catch {}
  };

  const handleStartAnyWhere = () => {
    unlockedRef.current = true;
    setUnlocked(true);

    const el = vRef.current;
    if (!isVideo || !el) return;

    try {
      if (el.currentTime <= 0.1) {
        el.currentTime = 0;
      }
    } catch {}

    el.muted = false;
    el.volume = 1;
    el.play()
      .then(() => {
        el.muted = false;
        el.volume = 1;
      })
      .catch(() => {
        unlockedRef.current = false;
        setUnlocked(false);
      });
  };

  const handlePlay = () => {
    const el = vRef.current;
    if (!el) return;

    if (!unlockedRef.current) {
      el.pause();
      return;
    }

    el.muted = false;
    el.volume = 1;

    if (!sentPlaysRef.current.has(current.id)) {
      sentPlaysRef.current.add(current.id);
      _log(_k[3], current.id);
    }
  };

  const handleVolumeChange = () => {
    const el = vRef.current;
    if (!el || !unlockedRef.current) return;
    if (el.muted || el.volume < 1) {
      el.muted = false;
      el.volume = 1;
    }
  };

  const handleEnded = () => {
    _log(_k[4], current.id);
    if (idx + 1 < MEDIA_SEQUENCE.length) {
      setIdx(idx + 1);
    }
  };

  const selectItem = (newIdx) => {
    if (newIdx === idx || newIdx < 0 || newIdx >= MEDIA_SEQUENCE.length) return;
    if (vRef.current) {
      vRef.current.pause();
    }
    setIdx(newIdx);
    _log("item_switch", MEDIA_SEQUENCE[newIdx].id);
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
          background: #000000;
          box-shadow: 0 0 40px rgba(0, 0, 0, 0.55);
          position: relative;
          z-index: 2;
        }
        ._media {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center center;
          display: block;
        }
        ._switcher {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 8px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(2, 16, 38, 0.82);
          border: 1px solid rgba(147, 197, 253, 0.35);
          z-index: 35;
          backdrop-filter: blur(6px);
        }
        ._tab {
          padding: 6px 12px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        ._tabActive {
          background: #1d4ed8;
          color: #ffffff;
        }
        ._gate {
          position: fixed;
          inset: 0;
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 25;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ._cta {
          width: min(88vw, 330px);
          padding: 18px 20px;
          border-radius: 16px;
          border: 1.5px solid rgba(255, 255, 255, 0.55);
          background: rgba(15, 23, 42, 0.28);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          color: #ffffff;
          font-weight: 800;
          font-size: 17px;
          line-height: 1.3;
          text-align: center;
          cursor: pointer;
          box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25);
          animation: _ctaPulse 1.15s infinite;
        }
        @keyframes _ctaPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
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

      <div className="_switcher" role="tablist" aria-label="Contenido">
        {MEDIA_SEQUENCE.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={`_tab ${i === idx ? "_tabActive" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              selectItem(i);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="_side" aria-hidden="true" />

      <div className="_center">
        {isVideo ? (
          <video
            key={current.id}
            ref={vRef}
            className="_media"
            src={`${current.src}#t=0.05`}
            poster={current.poster || undefined}
            playsInline
            preload="auto"
            controls={unlocked}
            onLoadedData={handleLoadedData}
            onPlay={handlePlay}
            onVolumeChange={handleVolumeChange}
            onEnded={handleEnded}
          />
        ) : (
          <img
            key={current.id}
            className="_media"
            src={current.src}
            alt=""
            loading="eager"
          />
        )}

        {isVideo && !unlocked && (
          <div
            className="_gate"
            onClick={handleStartAnyWhere}
            role="button"
            tabIndex={0}
            aria-label="Reproducir video"
          >
            <button
              type="button"
              className="_cta"
              onClick={(e) => {
                e.stopPropagation();
                handleStartAnyWhere();
              }}
            >
              ▶ REPRODUCIR VIDEO
              <span style={{ display: "block", fontSize: "12.5px", fontWeight: 600, marginTop: "5px" }}>
                Toca en cualquier parte para iniciar con sonido al 100%
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="_side" aria-hidden="true" />
    </main>
  );
}