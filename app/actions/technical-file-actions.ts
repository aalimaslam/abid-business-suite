"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "technicalFile",
  categoryModel: "technicalFileCategory",
  revalidatePath: "/technical-file",
  permissionSystemId: "technical-files"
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

export async function approveTechnicalFile(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.technicalFile.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/technical-file")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveTechnicalFile(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.technicalFile.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/technical-file")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addTechnicalFile(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    reviewDate: data.reviewDate ? new Date(data.reviewDate) : new Date(),
    nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : null,
    department: data.department,
    content: data.content || "",
  })
}

export async function addTechnicalFileReview(technicalFileId: string, data: { reviewerName: string, reviewDate: Date, nextReviewDate?: Date, details: string }) {
  try {
    const user = await getUser()
    const review = await prisma.technicalFileReview.create({
      data: {
        technicalFileId,
        reviewerName: data.reviewerName,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
        details: data.details,
        reviewedById: user?.id as string,
      },
    })
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getTechnicalFileReviews(technicalFileId: string) {
  try {
    const reviews = await prisma.technicalFileReview.findMany({
      where: { technicalFileId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: { select: { name: true } },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch reviews" }
  }
}

export async function deleteTechnicalFileReview(reviewId: string) {
  try {
    await prisma.technicalFileReview.delete({ where: { id: reviewId } })
    revalidatePath("/technical-file")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
