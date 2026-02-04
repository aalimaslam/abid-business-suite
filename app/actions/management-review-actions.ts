"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "managementReview",
  categoryModel: "managementReviewCategory",
  revalidatePath: "/management-reviews",
  permissionSystemId: "management-reviews"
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

export async function approveManagementReview(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.managementReview.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/management-reviews")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteManagementReviewReview(reviewId: string) {
  try {
    await prisma.managementReviewReview.delete({ where: { id: reviewId } })
    revalidatePath("/management-reviews")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveManagementReview(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.managementReview.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/management-reviews")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addManagementReview(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    reviewDate: data.reviewDate ? new Date(data.reviewDate) : new Date(),
    nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : null,
    location: data.location || "IMS",
    content: data.content || "",
  })
}

export async function editManagementReview(
  id: string,
  data: {
    title?: string
    version?: string
    reviewDate?: Date
    nextReviewDate?: Date
    location?: string
  },
) {
  try {
    const user = await getUser()
    await prisma.managementReview.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath("/management-reviews")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getManagementReviewReviews(managementReviewId: string) {
  try {
    const reviews = await prisma.managementReviewReview.findMany({
      where: { managementReviewId },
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

export async function addManagementReviewReview(
  managementReviewId: string,
  data: {
    reviewerName: string
    reviewDate: Date
    nextReviewDate?: Date
    details: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.managementReviewReview.create({
      data: {
        managementReviewId,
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
