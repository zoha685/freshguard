import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ProfileInput } from "@/lib/validators";
import { fail, firstError, readBody, serverError } from "@/lib/http";

export async function PATCH(req) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please log in", 401);
    const input = ProfileInput.safeParse(await readBody(req));
    if (!input.success) return fail(firstError(input));
    Object.assign(user, input.data);
    await user.save();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
