import "./globals.css";

export const metadata = {
  title: "FreshGuard AI",
  description: "Check if your food is fresh, stale or spoiled from a photo.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
