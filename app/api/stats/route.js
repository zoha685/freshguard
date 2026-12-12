import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getStats } from "@/lib/scans";
import { fail, serverError } from "@/lib/http";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please log in", 401);
    return NextResponse.json(await getStats(user._id));
  } catch (err) {
    return serverError(err);
  }
}
