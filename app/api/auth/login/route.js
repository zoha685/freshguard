import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { LoginInput } from "@/lib/validators";
import { fail, firstError, readBody, serverError } from "@/lib/http";
import User from "@/models/User";

export async function POST(req) {
  try {
    const input = LoginInput.safeParse(await readBody(req));
    if (!input.success) return fail(firstError(input));

    await connectDB();
    const user = await User.findOne({ email: input.data.email });
    if (user?.lockedUntil > new Date()) return fail("Too many tries. Wait 15 minutes.", 429);

    if (!user || !(await bcrypt.compare(input.data.password, user.passwordHash))) {
      if (user) {
        user.failedLogins += 1;
        if (user.failedLogins >= 5) {
          user.failedLogins = 0;
          user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await user.save();
      }
      return fail("Wrong email or password", 401);
    }

    user.failedLogins = 0;
    await user.save();
    await createSession(user._id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
