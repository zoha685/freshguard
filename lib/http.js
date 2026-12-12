import { NextResponse } from "next/server";

export const fail = (error, status = 400) => NextResponse.json({ error }, { status });
export const firstError = (parsed) => parsed.error.issues[0].message;
export const readBody = (req) => req.json().catch(() => ({}));

export const serverError = (err) => {
  console.error(err);
  return fail("Something went wrong. Please try again.", 500);
};
