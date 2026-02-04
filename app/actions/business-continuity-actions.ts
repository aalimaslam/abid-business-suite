"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "businessContinuity",
  categoryModel: "businessContinuityCategory",
  revalidatePath: "/business-continuity",
  permissionSystemId: "business-continuity"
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

export async function approveBusinessContinuity(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.businessContinuity.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/business-continuity")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveBusinessContinuity(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.businessContinuity.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/business-continuity")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addBusinessContinuity(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
    location: data.location || "IMS",
    content: data.content || "",
  })
}

export async function editBusinessContinuity(
  id: string,
  data: {
    title?: string
    version?: string
    issueDate?: Date
    location?: string
  },
) {
  try {
    const user = await getUser()
    await prisma.businessContinuity.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath("/business-continuity")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addBusinessContinuityReview(
  businessContinuityId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.businessContinuityReview.create({
      data: {
        businessContinuityId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/business-continuity/${businessContinuityId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getBusinessContinuityReviews(businessContinuityId: string) {
  try {
    const reviews = await prisma.businessContinuityReview.findMany({
      where: { businessContinuityId },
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

export async function deleteBusinessContinuityReview(reviewId: string) {
  try {
    await prisma.businessContinuityReview.delete({ where: { id: reviewId } })
    revalidatePath("/business-continuity")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
