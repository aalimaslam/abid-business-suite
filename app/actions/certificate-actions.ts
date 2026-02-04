"use server"

import prisma from "@/lib/db"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"

const registryActions = createRegistryActions({
  model: "certificate",
  categoryModel: "certificateCategory",
  revalidatePath: "/certificate",
  permissionSystemId: "certificates"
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

export async function approveCertificate(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    const certificate = await prisma.certificate.findUnique({
      where: { id },
      select: { approved: true },
    })
    await prisma.certificate.update({
      where: { id },
      data: {
        approved: !certificate?.approved,
        updatedById: user?.id,
      },
    })
    revalidatePath("/certificate")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addCertificate(categoryId: string, title: string) {
  return registryActions.addItem(categoryId, title)
}

export async function editCertificate(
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
    await prisma.certificate.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath(`/certificate/${id}`)
    revalidatePath("/certificate")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addCertificateReview(
  certificateId: string,
  data: {
    details: string
    reviewDate: Date
    nextReviewDate?: Date
    reviewerName: string
  },
) {
  try {
    const user = await getUser()
    const review = await prisma.certificateReview.create({
      data: {
        certificateId,
        reviewedById: user?.id as string,
        reviewerName: data.reviewerName,
        details: data.details,
        reviewDate: data.reviewDate,
        nextReviewDate: data.nextReviewDate,
      }
    })
    revalidatePath(`/certificate/${certificateId}`)
    return { success: true, data: review }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getCertificateReviews(certificateId: string) {
  try {
    const reviews = await prisma.certificateReview.findMany({
      where: { certificateId },
      orderBy: { reviewDate: "desc" },
      include: {
        reviewedBy: {
          select: { name: true, email: true },
        },
      },
    })
    return { success: true, data: reviews }
  } catch (error) {
    return { success: false, error: "Failed to fetch reviews" }
  }
}

export async function deleteCertificateReview(reviewId: string) {
  try {
    await prisma.certificateReview.delete({ where: { id: reviewId } })
    revalidatePath("/certificate")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
