import { notFound } from "next/navigation";
import pages from "@/data/pages.json";
const P = pages as Record<string, { title: string; html: string }>;
export default async function Page({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params; const p = P[handle]; if (!p) notFound();
  return (<div className="page" style={{ padding: "24px 0", maxWidth: 900 }}><h1>{p.title}</h1><div dangerouslySetInnerHTML={{ __html: p.html }} /></div>);
}
