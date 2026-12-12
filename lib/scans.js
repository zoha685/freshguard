import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";

const PER_PAGE = 8;

// Every query includes userId, so users only see their own data.
export async function listScans(userId, { q = "", status = "", page = 1 } = {}) {
  await connectDB();
  const filter = { userId };
  const search = String(q).replace(/[^A-Za-z ]/g, "").slice(0, 40);
  if (search) filter.item = { $regex: search, $options: "i" };
  if (["Fresh", "Borderline", "Spoiled", "Uncertain"].includes(status)) filter.status = status;
  const current = Math.max(1, parseInt(page, 10) || 1);
  const [scans, total] = await Promise.all([
    Scan.find(filter).sort({ createdAt: -1 }).skip((current - 1) * PER_PAGE).limit(PER_PAGE).lean(),
    Scan.countDocuments(filter),
  ]);
  return { scans, total, page: current, pages: Math.max(1, Math.ceil(total / PER_PAGE)) };
}

export async function getStats(userId) {
  await connectDB();
  const scans = await Scan.find({ userId }).select("item status feedback action createdAt").lean();
  const count = (list, pick) =>
    list.reduce((out, s) => ({ ...out, [pick(s)]: (out[pick(s)] || 0) + 1 }), {});
  const rated = scans.filter((s) => s.feedback);
  const days = [...Array(7)].map((_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
    return { day: day.slice(5), count: scans.filter((s) => s.createdAt.toISOString().slice(0, 10) === day).length };
  });
  return {
    total: scans.length,
    byStatus: count(scans, (s) => s.status),
    topItems: Object.entries(count(scans, (s) => s.item)).sort((a, b) => b[1] - a[1]).slice(0, 5),
    discarded: scans.filter((s) => s.action === "discarded").length,
    rated: rated.length,
    correct: rated.filter((s) => s.feedback === "correct").length,
    days,
  };
}
