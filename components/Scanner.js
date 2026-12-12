"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";
import Camera from "./Camera";

// Shrinks the photo in the browser before uploading.
function shrink(img, size, quality) {
  const scale = Math.min(1, size / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export default function Scanner() {
  const router = useRouter();
  const [photo, setPhoto] = useState(null);
  const [foodName, setFoodName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const use = (img) => {
    setError("");
    setPhoto({ image: shrink(img, 800, 0.85), thumbnail: shrink(img, 160, 0.7) });
  };

  async function choose(e) {
    const file = e.target.files[0];
    setError("");
    setPhoto(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file (JPG, PNG or WEBP).");
    try {
      use(await createImageBitmap(file));
    } catch {
      setError("This image could not be opened. Try another one.");
    }
  }

  async function scan() {
    setBusy(true);
    setError("");
    try {
      const data = await api("/api/scans", "POST", { ...photo, foodName });
      router.push(`/history/${data.id}?tip=${encodeURIComponent(data.tip)}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <label>Food photo<input type="file" accept="image/*" onChange={choose} /></label>
      <Camera onCapture={use} onError={setError} />
      {photo && <img className="preview" src={photo.image} alt="Selected food" />}
      <label>
        Food name (optional, use it if the AI does not recognise your food)
        <input value={foodName} maxLength={40} placeholder="e.g. mango" onChange={(e) => setFoodName(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button onClick={scan} disabled={!photo || busy}>{busy ? "Analysing, please wait..." : "Run Freshness Scan"}</button>
    </div>
  );
}
