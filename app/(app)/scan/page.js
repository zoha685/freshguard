import Scanner from "@/components/Scanner";
import { CHECKLIST } from "@/lib/content";

export default function ScanPage() {
  return (
    <>
      <h2 className="section-heading">AI Freshness Scanner</h2>
      <div className="columns">
        <div>
          <Scanner />
          <div dangerouslySetInnerHTML={{ __html: CHECKLIST }} />
        </div>
        <div className="empty-card">
          <div className="badge-pill">AI DIAGNOSTIC ENGINE READY</div>
          <h2>Upload or Capture a Food Item</h2>
          <p>Choose a clear photo and click <strong>Run Freshness Scan</strong>. You will receive:</p>
          <p>Food identification, a freshness grade with probabilities, health risks and safety steps.</p>
          <p className="muted">20 scans per day.</p>
        </div>
      </div>
    </>
  );
}
