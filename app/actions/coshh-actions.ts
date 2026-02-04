"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "coshh",
  categoryModel: "cOSHHCategory",
  revalidatePath: "/coshh",
  permissionSystemId: "coshhs"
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

export async function approveCOSHH(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.cOSHH.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/coshh")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function disapproveCOSHH(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.cOSHH.update({
      where: { id },
      data: {
        approved: false,
        updatedById: user?.id,
      },
    })
    revalidatePath("/coshh")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addCOSHH(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    reviewDate: data.reviewDate ? new Date(data.reviewDate) : new Date(),
    nextReviewDate: data.nextReviewDate ? new Date(data.nextReviewDate) : null,
    department: data.department,
    content: data.content,
  })
}

export async function editCOSHH(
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
    await prisma.cOSHH.update({
      where: { id },
      data: {
        ...data,
        updatedById: user.id as string,
      },
    })
    revalidatePath("/coshh")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addCOSHHReview(
  coshhId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.cOSHHReview.create({
      data: {
        coshhId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/coshh/${coshhId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getCOSHHReviews(coshhId: string) {
  try {
    const reviews = await prisma.cOSHHReview.findMany({
      where: { coshhId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: { select: { name: true, email: true } },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch COSHH reviews" }
  }
}

export async function deleteCOSHHReview(reviewId: string) {
  try {
    await prisma.cOSHHReview.delete({ where: { id: reviewId } })
    revalidatePath("/coshh")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
