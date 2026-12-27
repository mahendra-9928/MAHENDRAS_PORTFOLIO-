import { readState } from "@/lib/server";
import { visibleData } from "@/lib/model";
import Portfolio from "./Portfolio";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { published: d } = await readState();
  return {
    title: [d.first + " " + d.last, d.role].filter(Boolean).join(" | "),
    description: d.description,
  };
}
export default async function Home() {
  const state = await readState();
  return <Portfolio info={visibleData(state.published)} />;
}
