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
          background: #000000;
          overflow: hidden;
        }
        ._stage {
          width: 100%;
          height: 100dvh;
          background: #000000;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
        }
        ._frame {
          width: 100%;
          height: 100%;
          max-width: 440px;
          display: flex;
          align-items: center;
          justify-content: center;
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
          bottom: clamp(24px, 6dvh, 56px);
          left: 50%;
          transform: translateX(-50%);
          width: min(88vw, 340px);
          padding: 13px 16px;
          border-radius: 14px;
          border: 2px solid #ffffff;
          background: #dc2626;
          color: #ffffff;
          font-weight: 800;
          font-size: 14px;
          line-height: 1.25;
          text-align: center;
          cursor: pointer;
          z-index: 30;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.85);
          animation: _ctaPulse 1.2s infinite;
        }
        @keyframes _ctaPulse {
          0%, 100% { transform: translateX(-50%) scale(1); }
          50% { transform: translateX(-50%) scale(1.04); }
        }
      `}</style>

      <div className="_frame">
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