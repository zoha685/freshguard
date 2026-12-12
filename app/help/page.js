import { HELP } from "@/lib/content";

export default function HelpPage() {
  return <main dangerouslySetInnerHTML={{ __html: HELP }} />;
}
