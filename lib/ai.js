// All calls to the AI live in this file.
// The models run in a Python service on Hugging Face; this asks it for JSON.
export async function analyzeImage(image, foodName) {
  const base = `${process.env.AI_SPACE_URL}/gradio_api/call/scan`;
  const headers = { "Content-Type": "application/json" };
  if (process.env.HF_TOKEN) headers.Authorization = `Bearer ${process.env.HF_TOKEN}`;
  const signal = AbortSignal.timeout(50_000);

  // Step 1: send the photo and get a ticket number.
  const start = await fetch(base, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify({ data: [image, foodName] }),
  });
  if (!start.ok) throw new Error(`AI service error ${start.status}`);
  const { event_id } = await start.json();

  // Step 2: collect the answer for that ticket.
  const res = await fetch(`${base}/${event_id}`, { headers, signal });
  const text = await res.text();
  const match = text.match(/event: complete\s*\ndata: (.*)/);
  if (!match) throw new Error("AI service did not return a result");
  return JSON.parse(match[1])[0];
}
