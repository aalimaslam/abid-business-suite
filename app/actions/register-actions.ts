"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/db"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "register",
  categoryModel: "registerCategory",
  revalidatePath: "/registers",
  permissionSystemId: "registers"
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

export async function approveRegister(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    const register = await prisma.register.findUnique({
      where: { id },
      select: { approved: true },
    })
    await prisma.register.update({
      where: { id },
      data: {
        approved: !register?.approved,
        updatedById: user?.id,
      },
    })
    revalidatePath("/registers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteRegisterReview(reviewId: string) {
  try {
    const review = await prisma.registerReview.findUnique({ where: { id: reviewId } })
    await prisma.registerReview.delete({ where: { id: reviewId } })
    if (review) revalidatePath(`/registers/${review.registerId}`)
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addRegister(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  const getValue = (key: string): any => {
    if (data instanceof FormData) return data.get(key)
    return data[key]
  }

  return registryActions.addItem(getValue("categoryId"), getValue("title"), {
    version: getValue("version") || "1",
    reviewDate: getValue("reviewDate") ? new Date(getValue("reviewDate")) : new Date(),
    department: getValue("department") || "",
    content: getValue("content") || "",
  })
}

export async function updateRegister(id: string, formData: FormData) {
  try {
    const user = await getUser()
    const title = formData.get("title") as string
    const categoryId = formData.get("categoryId") as string
    const version = formData.get("version") as string
    const reviewDate = new Date(formData.get("reviewDate") as string)
    const nextReviewDate = formData.get("nextReviewDate") ? new Date(formData.get("nextReviewDate") as string) : null
    const department = formData.get("department") as string
    const content = formData.get("content") as string

    await prisma.register.update({
      where: { id },
      data: {
        title,
        categoryId,
        version,
        reviewDate,
        nextReviewDate,
        department,
        content: content || "",
        updatedById: user?.id,
      },
    })

    revalidatePath("/registers")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getRegisterReviews(registerId: string) {
  try {
    const reviews = await prisma.registerReview.findMany({
      where: { registerId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: { select: { name: true } },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to get reviews" }
  }
}

export async function addRegisterReview(formData: FormData) {
  try {
    const user = await getUser()
    const registerId = formData.get("registerId") as string
    const reviewerName = formData.get("reviewerName") as string
    const reviewDate = new Date(formData.get("reviewDate") as string)
    const nextReviewDate = formData.get("nextReviewDate") ? new Date(formData.get("nextReviewDate") as string) : null
    const details = formData.get("details") as string

    const review = await prisma.registerReview.create({
      data: {
        registerId,
        reviewerName,
        reviewDate,
        nextReviewDate,
        details,
        reviewedById: user?.id as string,
      },
    })

    revalidatePath(`/registers/${registerId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
