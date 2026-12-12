import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ScanUpdate } from "@/lib/validators";
import { fail, firstError, readBody, serverError } from "@/lib/http";
import Scan from "@/models/Scan";

// Returns the filter for "this scan, only if it belongs to me".
async function owned(params) {
  const user = await getCurrentUser();
  if (!user) return { error: fail("Please log in", 401) };
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return { error: fail("Not found", 404) };
  return { filter: { _id: id, userId: user._id } };
}

export async function GET(_req, { params }) {
  try {
    const { error, filter } = await owned(params);
    if (error) return error;
    const scan = await Scan.findOne(filter);
    return scan ? NextResponse.json(scan) : fail("Not found", 404);
  } catch (err) {
    return serverError(err);
  }
}

export async function PATCH(req, { params }) {
  try {
    const { error, filter } = await owned(params);
    if (error) return error;
    const input = ScanUpdate.safeParse(await readBody(req));
    if (!input.success) return fail(firstError(input));
    const scan = await Scan.findOneAndUpdate(filter, input.data, { new: true });
    return scan ? NextResponse.json(scan) : fail("Not found", 404);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_req, { params }) {
  try {
    const { error, filter } = await owned(params);
    if (error) return error;
    const scan = await Scan.findOneAndDelete(filter);
    return scan ? NextResponse.json({ ok: true }) : fail("Not found", 404);
  } catch (err) {
    return serverError(err);
  }
}
