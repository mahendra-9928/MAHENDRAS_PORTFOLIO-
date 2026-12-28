import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
export const metadata = {
  title: "Mahendra Sharma | Data Analyst",
  description:
    "Explore analytics projects, dashboards and machine learning work by Mahendra Sharma.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
