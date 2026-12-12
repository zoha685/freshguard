"use client";
import { useEffect, useRef, useState } from "react";

// Opens the webcam and hands the captured picture to the scanner.
export default function Camera({ onCapture, onError }) {
  const video = useRef(null);
  const stream = useRef(null);
  const [on, setOn] = useState(false);

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setOn(false);
  };
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  async function start() {
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.current.srcObject = stream.current;
      setOn(true);
    } catch {
      onError("Camera not available. Allow camera access or upload a photo instead.");
    }
  }

  function capture() {
    if (!video.current.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.current.videoWidth;
    canvas.height = video.current.videoHeight;
    canvas.getContext("2d").drawImage(video.current, 0, 0);
    onCapture(canvas);
    stop();
  }

  return (
    <div>
      <video ref={video} autoPlay playsInline muted hidden={!on} />
      {on ? (
        <><button onClick={capture}>Capture photo</button><button type="button" onClick={stop}>Close camera</button></>
      ) : (
        <button className="secondary-btn" onClick={start}>Use live webcam</button>
      )}
    </div>
  );
}
