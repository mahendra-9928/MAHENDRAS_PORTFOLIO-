import Lock from "./Lock";
import { adminReady } from "@/lib/server";
import "./editor.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin login | Portfolio studio",
  robots: { index: false, follow: false },
};
export default function Admin() {
  return (
    <Lock
      unavailable={
        adminReady()
          ? ""
          : "The editor is locked. The owner must configure a private store and an admin password before signing in."
      }
    />
  );
}
