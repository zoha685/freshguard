import { HEALTH } from "@/lib/content";

export default function GuidePage() {
  return <main dangerouslySetInnerHTML={{ __html: HEALTH }} />;
}
