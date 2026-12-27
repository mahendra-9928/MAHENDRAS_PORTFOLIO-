"use client";
import { useEffect, useState } from "react";
import { schema, type PortfolioData, visibleData } from "@/lib/model";
import Portfolio from "../../Portfolio";
export default function Preview() {
  const [data, setData] = useState<PortfolioData>();
  useEffect(() => {
    if (window.parent === window.self) return;
    function onMessage(event: MessageEvent) {
      if (
        event.source !== window.parent ||
        event.origin !== location.origin ||
        event.data?.type !== "portfolio-data"
      )
        return;
      const parsed = schema.safeParse(event.data.data);
      if (parsed.success) setData(visibleData(parsed.data));
    }
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "preview-ready" }, location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return data ? (
    <Portfolio info={data} preview />
  ) : (
    <div className="gate">
      Open Preview from the <a href="/admin">admin panel</a>
    </div>
  );
}
