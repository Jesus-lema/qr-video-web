const stats = {
  pageViews: 0,
  videoPlays: 0,
  visitors: new Map(),
};

export default function handler(req, res) {
  if (req.method === "POST") {
    const { eventType, visitorId = "anon", qrTag = "general" } = req.body || {};

    if (eventType === "page_view") {
      stats.pageViews += 1;
    } else if (eventType === "video_play") {
      stats.videoPlays += 1;
    }

    const current = stats.visitors.get(visitorId) || {
      visitorId,
      qrTag,
      entered: false,
      played: false,
      lastSeen: new Date().toISOString(),
      userAgent: req.headers["user-agent"] || "desconocido",
    };

    if (eventType === "page_view") current.entered = true;
    if (eventType === "video_play") current.played = true;
    current.lastSeen = new Date().toISOString();

    stats.visitors.set(visitorId, current);

    return res.status(200).json({
      ok: true,
      pageViews: stats.pageViews,
      videoPlays: stats.videoPlays,
    });
  }

  if (req.method === "GET") {
    return res.status(200).json({
      pageViews: stats.pageViews,
      videoPlays: stats.videoPlays,
      visitors: Array.from(stats.visitors.values()),
    });
  }

  return res.status(405).json({ error: "Método no permitido" });
}