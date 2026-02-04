"use server"

import prisma from "@/lib/db"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"

const registryActions = createRegistryActions({
  model: "policy",
  categoryModel: "policyCategory",
  revalidatePath: "/policies",
  permissionSystemId: "policies"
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

export async function approvePolicy(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.policy.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/policies")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addPolicy(categoryId: string, title: string) {
  return registryActions.addItem(categoryId, title)
}

export async function editPolicy(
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
    await prisma.policy.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath(`/policies/${id}`)
    revalidatePath("/policies")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getPolicyReviews(policyId: string) {
  try {
    const reviews = await prisma.policyReview.findMany({
      where: { policyId },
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

export async function addPolicyReview(
  policyId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  }
) {
  try {
    const user = await getUser()
    const review = await prisma.policyReview.create({
      data: {
        ...data,
        policyId,
        reviewedById: user?.id as string,
      },
    })
    revalidatePath(`/policies/${policyId}`)
    return { success: true, review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deletePolicyReview(reviewId: string) {
  try {
    await prisma.policyReview.delete({ where: { id: reviewId } })
    revalidatePath("/policies")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
