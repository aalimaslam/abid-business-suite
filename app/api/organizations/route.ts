import { NextResponse } from "next/server"
import prisma from "@/lib/db"
import { hasPermission } from "@/lib/auth"

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
}

export async function GET() {
  try {
    const orgs = await prisma.organization.findMany({ orderBy: { createdAt: "desc" } })
    return NextResponse.json(orgs)
  } catch (error) {
    console.error("GET /api/organizations error:", error)
    return NextResponse.json({ error: "Unable to fetch organizations" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const canManage = await hasPermission("manage_organizations")
    if (!canManage) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const name = (body.name || "").trim()

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const slug = body.slug ? String(body.slug).trim() : slugify(name)

    const existing = await prisma.organization.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json({ error: "Organization with that slug already exists" }, { status: 409 })
    }

    const org = await prisma.organization.create({
      data: {
        name,
        slug,
        settings: body.settings || {},
        allowedSystems: Array.isArray(body.allowedSystems) ? body.allowedSystems : [],
      },
    })

    return NextResponse.json(org, { status: 201 })
  } catch (error) {
    console.error("POST /api/organizations error:", error)
    return NextResponse.json({ error: "Unable to create organization" }, { status: 500 })
  }
}
