import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { analyzeImage } from "@/lib/ai";
import { historyTip } from "@/lib/advice";
import { listScans } from "@/lib/scans";
import { AiResult, ScanInput } from "@/lib/validators";
import { fail, firstError, readBody, serverError } from "@/lib/http";
import Scan from "@/models/Scan";
import User from "@/models/User";

export const maxDuration = 60;
const DAILY_LIMIT = 20;
const STATUS = { Fresh: "Fresh", Borderline_Stale: "Borderline", Spoiled_Rotten: "Spoiled" };

export async function GET(req) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please log in", 401);
    const params = Object.fromEntries(new URL(req.url).searchParams);
    return NextResponse.json(await listScans(user._id, params));
  } catch (err) {
    return serverError(err);
  }
}

// Pipeline: log in -> validate -> limit -> AI -> verify -> save -> show
export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please log in", 401);

    const input = ScanInput.safeParse(await readBody(req));
    if (!input.success) return fail(firstError(input));

    const today = new Date().toISOString().slice(0, 10);
    await User.updateOne({ _id: user._id, usageDay: { $ne: today } }, { usageDay: today, usageCount: 0 });
    const allowed = await User.findOneAndUpdate(
      { _id: user._id, usageCount: { $lt: DAILY_LIMIT } },
      { $inc: { usageCount: 1 } }
    );
    if (!allowed) return fail("Daily limit of 20 scans reached. Try again tomorrow.", 429);

    let result;
    try {
      const { image, foodName } = input.data;
      result = AiResult.parse(await analyzeImage(image, foodName));
    } catch (err) {
      console.error("AI failed:", err);
      return fail("The AI is waking up or busy. Please wait one minute and try again.", 502);
    }
    if (!result.is_food) {
      return fail(`This looks like "${result.guess}", not a food I know. If it is food, type its name and scan again.`, 422);
    }

    const item = result.item.toLowerCase();
    const previous = await Scan.find({ userId: user._id, item }).sort({ createdAt: -1 }).limit(5).lean();
    const scan = await Scan.create({
      userId: user._id,
      item,
      aiConfirmed: result.ai_confirmed,
      itemConfidence: result.item_confidence,
      status: result.confidence < 0.55 ? "Uncertain" : STATUS[result.label],
      confidence: result.confidence,
      probabilities: result.probabilities,
      thumbnail: input.data.thumbnail,
      modelName: "MobileNetV2 (ImageNet) + universal_food_freshness",
    });
    return NextResponse.json({ id: String(scan._id), tip: historyTip(item, previous) }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
