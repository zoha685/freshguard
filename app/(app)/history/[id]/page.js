import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import ScanEditor from "@/components/ScanEditor";
import { ADVICE, DETAILS } from "@/lib/advice";
import { getCurrentUser } from "@/lib/auth";
import Scan from "@/models/Scan";

const percent = (n) => `${(n * 100).toFixed(1)}%`;

export default async function ScanDetail({ params, searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const { tip } = await searchParams;
  if (!mongoose.isValidObjectId(id)) notFound();
  const scan = await Scan.findOne({ _id: id, userId: user._id });
  if (!scan) notFound();
  const [title, text] = ADVICE[scan.status][user.language];

  return (
    <>
      <div className="card">
        <img className="preview" src={scan.thumbnail} alt={scan.item} />
        <h1 className="name-title">{scan.item}</h1>
        <p className="muted">
          {scan.aiConfirmed ? `Food identified by AI (${percent(scan.itemConfidence)})` : "Food name typed by you (not confirmed by AI)"}
        </p>
        <div dir={user.language === "ur" ? "rtl" : "ltr"}>
          <p className={`tag ${scan.status}`}>{title}</p>
          <p>{text}</p>
        </div>
        {tip && <p><b>Your history:</b> {tip.slice(0, 200)}</p>}
        <div className="advice-box">
          <h3>Health Impact &amp; Consumption Risk</h3>
          <p>{DETAILS[scan.status].impact}</p>
        </div>
        <div className="advice-box">
          <h3>Recommended Safety &amp; Handling Measures</h3>
          <ul>{DETAILS[scan.status].steps.map((step) => <li key={step}>{step}</li>)}</ul>
        </div>
        <p>Model confidence: {percent(scan.confidence)}</p>
        {[...scan.probabilities].map(([name, value]) => (
          <div className="bar" key={name}><span>{name.replace("_", " ")}</span><div><i style={{ width: percent(value) }} /></div><b>{percent(value)}</b></div>
        ))}
        <p className="muted">This is a visual guide only. It cannot detect smell or germs.</p>
      </div>
      <ScanEditor scan={{ id, item: scan.item, note: scan.note, action: scan.action, feedback: scan.feedback }} />
    </>
  );
}
