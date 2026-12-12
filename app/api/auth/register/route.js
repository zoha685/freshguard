import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { RegisterInput } from "@/lib/validators";
import { fail, firstError, readBody, serverError } from "@/lib/http";
import User from "@/models/User";

export async function POST(req) {
  try {
    const input = RegisterInput.safeParse(await readBody(req));
    if (!input.success) return fail(firstError(input));
    const { name, email, password } = input.data;

    await connectDB();
    if (await User.exists({ email })) return fail("Email already in use", 409);
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    await createSession(user._id);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
