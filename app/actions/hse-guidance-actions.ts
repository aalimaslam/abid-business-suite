"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "hseGuidance",
  categoryModel: "hseGuidanceCategory",
  revalidatePath: "/hse-guidance",
  permissionSystemId: "hse-guidance"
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

export async function approveHseGuidance(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.hseGuidance.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/hse-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveHseGuidance(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.hseGuidance.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/hse-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addHseGuidance(categoryIdOrData: any, title?: string) {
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

export async function editHseGuidance(
  id: string,
  data: {
    title?: string
    version?: string
    reviewDate?: Date
    nextReviewDate?: Date
    department?: string
  },
) {
  try {
    const user = await getUser()
    await prisma.hseGuidance.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath("/hse-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addHseGuidanceReview(
  hseGuidanceId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.hseGuidanceReview.create({
      data: {
        hseGuidanceId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/hse-guidance/${hseGuidanceId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getHseGuidanceReviews(hseGuidanceId: string) {
  try {
    const reviews = await prisma.hseGuidanceReview.findMany({
      where: { hseGuidanceId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: { select: { name: true, email: true } },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch reviews" }
  }
}

export async function deleteHseGuidanceReview(reviewId: string) {
  try {
    await prisma.hseGuidanceReview.delete({ where: { id: reviewId } })
    revalidatePath("/hse-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
