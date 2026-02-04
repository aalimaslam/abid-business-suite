"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/db"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "correctiveAction",
  categoryModel: "correctiveActionCategory",
  revalidatePath: "/corrective-actions",
  permissionSystemId: "corrective-actions"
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

export async function approveCorrectiveAction(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    const correctiveAction = await prisma.correctiveAction.findUnique({
      where: { id },
      select: { approved: true },
    })
    await prisma.correctiveAction.update({
      where: { id },
      data: {
        approved: !correctiveAction?.approved,
        updatedById: user?.id,
      },
    })
    revalidatePath("/corrective-actions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addCorrectiveAction(categoryId: string, title: string) {
  return registryActions.addItem(categoryId, title)
}

export async function createCorrectiveAction(formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string
  const categoryId = formData.get("categoryId") as string

  try {
    const correctiveAction = await prisma.correctiveAction.create({
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        categoryId,
        createdById: user.id,
      },
    })
    revalidatePath("/corrective-actions")
    return { success: true, correctiveAction }
  } catch (error) {
    return { error: "Failed to create corrective action" }
  }
}

export async function updateCorrectiveAction(correctiveActionId: string, formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string

  try {
    const correctiveAction = await prisma.correctiveAction.update({
      where: { id: correctiveActionId },
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        updatedById: user.id,
      },
    })
    revalidatePath("/corrective-actions")
    revalidatePath(`/corrective-actions/${correctiveActionId}`)
    return { success: true, correctiveAction }
  } catch (error) {
    return { error: "Failed to update corrective action" }
  }
}

export async function addCorrectiveActionReview(correctiveActionId: string, formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const details = formData.get("details") as string
  const reviewDate = formData.get("reviewDate") as string
  const nextReviewDate = formData.get("nextReviewDate") as string
  const reviewerName = formData.get("reviewerName") as string

  try {
    const review = await prisma.correctiveActionReview.create({
      data: {
        correctiveActionId,
        reviewedById: user.id,
        reviewerName,
        details,
        reviewDate: new Date(reviewDate),
        nextReviewDate: nextReviewDate ? new Date(nextReviewDate) : null,
      },
    })
    revalidatePath(`/corrective-actions/${correctiveActionId}`)
    return { success: true, review }
  } catch (error) {
    return { error: "Failed to add review" }
  }
}

export async function getCorrectiveActionReviews(correctiveActionId: string) {
  try {
    const reviews = await prisma.correctiveActionReview.findMany({
      where: { correctiveActionId },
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

export async function deleteCorrectiveActionReview(reviewId: string) {
  try {
    await prisma.correctiveActionReview.delete({ where: { id: reviewId } })
    revalidatePath("/corrective-actions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
