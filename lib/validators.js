import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email").max(100);
const password = z.string().min(8, "Password needs at least 8 characters").max(72);
const name = z.string().trim().min(2, "Name is too short").max(50);

export const RegisterInput = z.object({ name, email, password });
export const LoginInput = z.object({ email, password: z.string().min(1, "Enter your password").max(72) });
export const ProfileInput = z.object({ name, language: z.enum(["en", "ur"]) });

const jpeg = (max) =>
  z.string().startsWith("data:image/jpeg;base64,", "Only images are allowed").max(max, "Image is too large");

export const ScanInput = z.object({
  image: jpeg(1_500_000),
  thumbnail: jpeg(60_000),
  foodName: z.string().trim().max(40).regex(/^[A-Za-z ]*$/, "Food name: English letters only").default(""),
});

export const ScanUpdate = z.object({
  item: z.string().trim().min(1, "Name cannot be empty").max(40).optional(),
  note: z.string().trim().max(300).optional(),
  action: z.enum(["", "eaten", "cooked", "discarded"]).optional(),
  feedback: z.enum(["", "correct", "incorrect"]).optional(),
});

// Checks what the AI sends back before we trust or save it.
export const AiResult = z.discriminatedUnion("is_food", [
  z.object({ ok: z.literal(true), is_food: z.literal(false), guess: z.string() }),
  z.object({
    ok: z.literal(true),
    is_food: z.literal(true),
    item: z.string(),
    ai_confirmed: z.boolean(),
    item_confidence: z.number().min(0).max(1),
    label: z.enum(["Fresh", "Borderline_Stale", "Spoiled_Rotten"]),
    confidence: z.number().min(0).max(1),
    probabilities: z.record(z.string(), z.number()),
  }),
]);
