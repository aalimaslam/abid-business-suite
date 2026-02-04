"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/db"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"

const registryActions = createRegistryActions({
  model: "procedure",
  categoryModel: "procedureCategory",
  revalidatePath: "/procedures",
  permissionSystemId: "procedures"
})

export const {
  toggleHighlight,
  archiveItem,
  unarchiveItem,
  deleteItem,
  reorderItem,
  addCategory,
  editCategory,
} = registryActions

// Specialized actions
export async function approveProcedure(id: string) {
  try {
    const user = await getUser()
    await prisma.procedure.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/procedures")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addProcedure(categoryId: string, title: string) {
  return registryActions.addItem(categoryId, title)
}

// Keep existing complex create/update if needed by custom forms
export async function createProcedure(formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string
  const categoryId = formData.get("categoryId") as string

  try {
    const procedure = await prisma.procedure.create({
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        categoryId,
        createdById: user.id,
      },
    })
    revalidatePath("/procedures")
    return { success: true, procedure }
  } catch (error) {
    return { error: "Failed to create procedure" }
  }
}

export async function updateProcedure(procedureId: string, formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string

  try {
    const procedure = await prisma.procedure.update({
      where: { id: procedureId },
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        updatedById: user.id,
      },
    })
    revalidatePath("/procedures")
    revalidatePath(`/procedures/${procedureId}`)
    return { success: true, procedure }
  } catch (error) {
    return { error: "Failed to update procedure" }
  }
}

export async function addProcedureReview(procedureId: string, formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const details = formData.get("details") as string
  const reviewDate = formData.get("reviewDate") as string
  const nextReviewDate = formData.get("nextReviewDate") as string
  const reviewerName = formData.get("reviewerName") as string

  try {
    const review = await prisma.procedureReview.create({
      data: {
        procedureId,
        reviewedById: user.id,
        reviewerName,
        details,
        reviewDate: new Date(reviewDate),
        nextReviewDate: nextReviewDate ? new Date(nextReviewDate) : null,
      },
    })
    revalidatePath(`/procedures/${procedureId}`)
    return { success: true, review }
  } catch (error) {
    return { error: "Failed to add review" }
  }
}

export async function getProcedureReviews(procedureId: string) {
  try {
    const reviews = await prisma.procedureReview.findMany({
      where: { procedureId },
      include: {
        reviewedBy: { select: { name: true, email: true } },
      },
      orderBy: { reviewDate: "desc" },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch reviews" }
  }
}

export async function deleteProcedureReview(reviewId: string) {
  try {
    await prisma.procedureReview.delete({ where: { id: reviewId } })
    revalidatePath("/procedures")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
