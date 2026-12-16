import { notFound } from "next/navigation";
import { tools } from "../tools";
import { Workspace } from "../workspace";
const routes = ["dashboard", "settings", ...tools.map((t) => t.slug)];
export function generateStaticParams() {
  return routes.map((section) => ({ section }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!routes.includes(section)) notFound();
  return <Workspace key={section} section={section} />;
}
