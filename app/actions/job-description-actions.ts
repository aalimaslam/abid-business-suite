"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/db"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "jobDescription",
  categoryModel: "jobDescriptionCategory",
  revalidatePath: "/job-descriptions",
  permissionSystemId: "job-descriptions"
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

export async function approveJobDescription(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.jobDescription.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/job-descriptions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteJobDescriptionReview(reviewId: string) {
  try {
    await prisma.jobDescriptionReview.delete({ where: { id: reviewId } })
    revalidatePath("/job-descriptions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveJobDescription(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.jobDescription.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/job-descriptions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addJobDescription(categoryIdOrData: any, title?: string) {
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

export async function editJobDescription(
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
    await prisma.jobDescription.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath("/job-descriptions")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getJobDescriptionReviews(jobDescriptionId: string) {
  try {
    const reviews = await prisma.jobDescriptionReview.findMany({
      where: { jobDescriptionId },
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

export async function addJobDescriptionReview(
  jobDescriptionId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  }
) {
  try {
    const user = await getUser()
    const review = await prisma.jobDescriptionReview.create({
      data: {
        ...data,
        jobDescriptionId,
        reviewedById: user?.id as string,
      },
    })
    revalidatePath(`/job-descriptions/${jobDescriptionId}`)
    return { success: true, review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
