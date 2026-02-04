"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/db"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"

const registryActions = createRegistryActions({
  model: "form",
  categoryModel: "formCategory",
  revalidatePath: "/forms",
  permissionSystemId: "forms"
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

export async function approveForm(id: string) {
  try {
    const user = await getUser()
    await prisma.form.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/forms")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addForm(categoryId: string, title: string) {
  return registryActions.addItem(categoryId, title)
}

// Complex actions for forms
export async function createForm(formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string
  const content = formData.get("content") as string
  const retentionPeriod = formData.get("retentionPeriod") as string
  const categoryId = formData.get("categoryId") as string

  try {
    const form = await prisma.form.create({
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        content,
        retentionPeriod,
        categoryId,
        createdById: user.id,
      },
    })
    revalidatePath("/forms")
    return { success: true, form }
  } catch (error) {
    return { error: "Failed to create form" }
  }
}

export async function updateForm(formId: string, formData: FormData) {
  const user = await getUser()
  if (!user) return { error: "Not authenticated" }

  const title = formData.get("title") as string
  const version = formData.get("version") as string
  const issueDate = formData.get("issueDate") as string
  const location = formData.get("location") as string
  const content = formData.get("content") as string
  const retentionPeriod = formData.get("retentionPeriod") as string

  try {
    const form = await prisma.form.update({
      where: { id: formId },
      data: {
        title,
        version,
        issueDate: new Date(issueDate),
        location,
        content,
        retentionPeriod,
        updatedById: user.id,
      },
    })
    revalidatePath("/forms")
    revalidatePath(`/forms/${formId}`)
    return { success: true, form }
  } catch (error) {
    return { error: "Failed to update form" }
  }
}

export async function addFormReview(
  formId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.formReview.create({
      data: {
        formId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/forms/${formId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getFormReviews(formId: string) {
  try {
    const reviews = await prisma.formReview.findMany({
      where: { formId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: { select: { name: true, email: true } },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch form reviews" }
  }
}

export async function deleteFormReview(reviewId: string) {
  try {
    await prisma.formReview.delete({ where: { id: reviewId } })
    revalidatePath("/forms")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
