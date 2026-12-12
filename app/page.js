import Link from "next/link";
import { HERO, HOME } from "@/lib/content";

export default function Home() {
  return (
    <main>
      <div dangerouslySetInnerHTML={{ __html: HERO }} />
      <Link className="scan-btn" href="/scan">Open AI Freshness Scanner →</Link>
      <Link className="secondary-btn" href="/guide">Read Spoiled Food Health Risks &amp; Safety Guide</Link>
      <Link className="secondary-btn" href="/help">Help &amp; User Manual</Link>
      <div dangerouslySetInnerHTML={{ __html: HOME }} />
    </main>
  );
}
