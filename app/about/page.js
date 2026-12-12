import { ABOUT } from "@/lib/content";

export default function AboutPage() {
  return <main dangerouslySetInnerHTML={{ __html: ABOUT }} />;
}
