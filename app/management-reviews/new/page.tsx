import { Suspense } from "react"
import { Loader } from "@/components/ui/loader"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  FileText,
  Star,
  CheckCircle,
  Calendar,
  Layers,
  MapPin,
  PenLine,
} from "lucide-react"
import Link from "next/link"
import prisma from "@/lib/db"
import { redirect, notFound } from "next/navigation"
import { getUser, hasPermission } from "@/lib/auth"

export default function NewManagementReviewPageWrapper() {
  return (
    <Suspense fallback={<Loader overlay message="Preparing a beautiful form…" />}>
      <NewManagementReviewPage />
    </Suspense>
  )
}

async function NewManagementReviewPage() {
  const canEdit = await hasPermission("write", "management-review")
  if (!canEdit) notFound()

  const categories = await prisma.managementReviewCategory.findMany({
    where: { archived: false },
    orderBy: { order: "asc" },
  })

  async function createManagementReview(formData: FormData) {
    "use server"

    const user = await getUser()
    if (!user) throw new Error("Unauthorized")

    const review = await prisma.managementReview.create({
      data: {
        title: formData.get("title") as string,
        categoryId: formData.get("categoryId") as string,
        version: formData.get("version") as string,
        reviewDate: new Date(formData.get("reviewDate") as string),
        nextReviewDate: formData.get("nextReviewDate")
          ? new Date(formData.get("nextReviewDate") as string)
          : null,
        location: formData.get("location") as string,
        content: (formData.get("content") as string) || "",
        highlighted: formData.has("highlighted"),
        approved: formData.has("approved"),
        createdById: (await getUser())!.id as string,
        order: 1,
      },
    })

    redirect(`/management-reviews/${review.id}`)
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="mb-12">
        <Link
          href="/management-reviews"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Management Reviews
        </Link>

        <div className="flex items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-lg">
            <FileText className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              New Management Review
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Create a structured, traceable management review with clarity and confidence.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-white to-indigo-50/40">
        <CardContent className="p-10">
          <form action={createManagementReview} className="space-y-14">
            {/* ⭐ Primary Fields */}
            <FormSection title="Core Information" emphasis>
              <HighlightField
                label="Title"
                icon={<PenLine className="h-4 w-4" />}
                helper="Clear, descriptive title helps future audits"
              >
                <input
                  name="title"
                  required
                  placeholder="Quarterly Management Review – Q2"
                  className="input-highlight"
                />
              </HighlightField>

              <HighlightField
                label="Category"
                icon={<Layers className="h-4 w-4" />}
              >
                <select name="categoryId" required className="input-highlight">
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </HighlightField>

              <HighlightField
                label="Review Date"
                icon={<Calendar className="h-4 w-4" />}
              >
                <input
                  type="date"
                  name="reviewDate"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  className="input-highlight"
                />
              </HighlightField>
            </FormSection>

            {/* Secondary */}
            <FormSection title="Additional Details">
              <Field label="Version">
                <input
                  name="version"
                  defaultValue="1.0"
                  className="input-soft"
                />
              </Field>

              <Field label="Location" icon={<MapPin className="h-4 w-4" />}>
                <input
                  name="location"
                  defaultValue="IMS"
                  className="input-soft"
                />
              </Field>

              <Field label="Next Review Date (optional)">
                <input
                  type="date"
                  name="nextReviewDate"
                  className="input-soft"
                />
              </Field>
            </FormSection>

            {/* Content */}
            <FormSection title="Discussion & Outcomes">
              <textarea
                name="content"
                rows={6}
                placeholder="Key discussions, decisions, risks, and action items…"
                className="input-soft resize-none"
              />
            </FormSection>

            {/* Flags */}
            <FormSection title="Status & Visibility">
              <div className="flex gap-8 flex-wrap">
                <Flag
                  name="highlighted"
                  icon={<Star className="h-4 w-4" />}
                  label="Highlight this review"
                  gradient="from-yellow-400 to-orange-400"
                />
                <Flag
                  name="approved"
                  icon={<CheckCircle className="h-4 w-4" />}
                  label="Mark as approved"
                  gradient="from-green-500 to-emerald-500"
                />
              </div>
            </FormSection>

            {/* Submit */}
            <div className="flex justify-end pt-6">
              <Button
                size="lg"
                className="px-10 py-6 text-base shadow-lg"
              >
                Create Management Review
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

/* ---------------- UI Helpers ---------------- */

function FormSection({
  title,
  children,
  emphasis,
}: {
  title: string
  children: React.ReactNode
  emphasis?: boolean
}) {
  return (
    <div
      className={`space-y-8 ${
        emphasis
          ? "p-6 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100"
          : ""
      }`}
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      <div className="grid gap-6 md:grid-cols-2">{children}</div>
    </div>
  )
}

function Field({
  label,
  icon,
  children,
}: {
  label: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </label>
      {children}
    </div>
  )
}

function HighlightField({
  label,
  icon,
  helper,
  children,
}: {
  label: string
  icon: React.ReactNode
  helper?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 font-semibold">
        <span className="text-indigo-600">{icon}</span>
        {label}
      </label>
      {children}
      {helper && (
        <p className="text-xs text-muted-foreground">{helper}</p>
      )}
    </div>
  )
}

function Flag({
  name,
  label,
  icon,
  gradient,
}: {
  name: string
  label: string
  icon: React.ReactNode
  gradient: string
}) {
  return (
    <label className="flex items-center gap-4 cursor-pointer">
      <input type="checkbox" name={name} className="peer sr-only" />
      <div
        className={`h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center
        peer-checked:bg-gradient-to-br ${gradient}
        peer-checked:text-white transition shadow`}
      >
        {icon}
      </div>
      <span className="text-sm font-medium">{label}</span>
    </label>
  )
}
