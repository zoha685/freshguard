import Nav from "@/components/Nav";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata = {
  title: "FreshGuard AI — Food Safety & Spoilage Platform",
  description: "Check if your food is fresh, stale or spoiled from a photo.",
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body>
        <div className="page">
          <div className="navbar-wrap">
            <div>
              <div className="navbar-brand">FreshGuard AI</div>
              <div className="navbar-sub">Comprehensive Food Spoilage Detection, Health Risk &amp; Safety Platform</div>
            </div>
            <div className="navbar-sub">Dual-Stage Computer Vision • Foodborne Illness Prevention</div>
          </div>
          <Nav loggedIn={Boolean(user)} />
        </div>
        {children}
        <div className="footer-bar">
          FreshGuard AI Platform • Food Spoilage Detection, Health Risk Education &amp; Safety Guide • <a href="/privacy">Privacy</a>
        </div>
      </body>
    </html>
  );
}
