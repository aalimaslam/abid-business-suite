"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "environmentalGuidance",
  categoryModel: "environmentalGuidanceCategory",
  revalidatePath: "/environmental-guidance",
  permissionSystemId: "environmental-guidance"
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

export async function approveEnvironmentalGuidance(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.environmentalGuidance.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/environmental-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveEnvironmentalGuidance(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.environmentalGuidance.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/environmental-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addEnvironmentalGuidance(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    reviewDate: data.reviewDate ? new Date(data.reviewDate) : new Date(),
    nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : null,
    department: data.location || "", // Note: model uses 'department' field
    content: data.content || "",
  })
}

export async function editEnvironmentalGuidance(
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
    await prisma.environmentalGuidance.update({
      where: { id },
      data: {
        title: data.title,
        version: data.version,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
        department: data.location,
        updatedById: user?.id,
      },
    })
    revalidatePath("/environmental-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addEnvironmentalGuidanceReview(
  environmentalGuidanceId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.environmentalGuidanceReview.create({
      data: {
        environmentalGuidanceId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/environmental-guidance/${environmentalGuidanceId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getEnvironmentalGuidanceReviews(environmentalGuidanceId: string) {
  try {
    const reviews = await prisma.environmentalGuidanceReview.findMany({
      where: { environmentalGuidanceId },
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

export async function deleteEnvironmentalGuidanceReview(reviewId: string) {
  try {
    await prisma.environmentalGuidanceReview.delete({ where: { id: reviewId } })
    revalidatePath("/environmental-guidance")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
