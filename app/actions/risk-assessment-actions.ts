"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "riskAssessment",
  categoryModel: "riskAssessmentCategory",
  revalidatePath: "/risk-assessments",
  permissionSystemId: "risk-assessments"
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

export async function approveRiskAssessment(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.riskAssessment.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/risk-assessments")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteRiskAssessmentReview(reviewId: string) {
  try {
    await prisma.riskAssessmentReview.delete({ where: { id: reviewId } })
    revalidatePath("/risk-assessments")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveRiskAssessment(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.riskAssessment.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/risk-assessments")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addRiskAssessment(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    reviewDate: data.reviewDate ? new Date(data.reviewDate) : new Date(),
    department: data.department,
    content: data.content || "",
    additionalRequirements: data.additionalRequirements,
    whoMayBeHarmed: data.whoMayBeHarmed ? { create: data.whoMayBeHarmed } : undefined,
    ppeRequirements: data.ppeRequirements ? { create: data.ppeRequirements } : undefined,
    assessmentDetails: data.assessmentDetails ? {
      create: data.assessmentDetails.map((detail: any, index: number) => ({
        ...detail,
        order: index + 1
      }))
    } : undefined
  })
}

export async function getRiskAssessmentReviews(riskAssessmentId: string) {
  try {
    const reviews = await prisma.riskAssessmentReview.findMany({
      where: { riskAssessmentId },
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

export async function addRiskAssessmentReview(
  riskAssessmentId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.riskAssessmentReview.create({
      data: {
        ...data,
        riskAssessmentId,
        reviewedById: user?.id as string,
      },
    })
    revalidatePath(`/risk-assessments/${riskAssessmentId}`)
    return { success: true, review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
