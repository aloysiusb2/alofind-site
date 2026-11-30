import { NextResponse } from "next/server";
export async function POST(req: Request) { const f = await req.formData().catch(() => null); console.log("NEWSLETTER", f?.get("email")); return NextResponse.redirect(new URL("/", req.url), 303); }
