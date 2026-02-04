import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import prisma from "@/lib/db"
import { canWrite } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const orgId = String(body.orgId || "").trim()

    if (!orgId) {
      return NextResponse.json({ error: "orgId is required" }, { status: 400 })
    }

    const org = await prisma.organization.findUnique({ where: { id: orgId } })
    if (!org) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 })
    }

    const allowed = await canWrite(orgId)
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const cookieStore = cookies()
    // httpOnly cookie for server-side reads
    cookieStore.set({
      name: "org-id",
      value: orgId,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    })

    // non-httpOnly cookie for client-side UI (shorter lifespan)
    cookieStore.set({
      name: "currentOrg",
      value: orgId,
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("POST /api/session/set-org error:", error)
    return NextResponse.json({ error: "Unable to set organization" }, { status: 500 })
  }
}
