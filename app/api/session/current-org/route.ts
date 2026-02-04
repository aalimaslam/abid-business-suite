import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import prisma from "@/lib/db"

export async function GET() {
  try {
    const cookieStore = cookies()
    const orgId = cookieStore.get("org-id")?.value || cookieStore.get("currentOrg")?.value

    if (!orgId) return NextResponse.json({ org: null })

    const org = await prisma.organization.findUnique({ where: { id: orgId } })
    if (!org) return NextResponse.json({ org: null })

    return NextResponse.json({ org: { id: org.id, name: org.name, slug: org.slug } })
  } catch (error) {
    console.error("GET /api/session/current-org error:", error)
    return NextResponse.json({ org: null }, { status: 500 })
  }
}
