"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { createRegistryActions } from "@/lib/actions/registry-factory"
import { ActionResponse } from "@/lib/actions/utils"

const registryActions = createRegistryActions({
  model: "manual",
  categoryModel: "manualCategory",
  revalidatePath: "/manual",
  permissionSystemId: "manuals"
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

export async function approveManual(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser()
    await prisma.manual.update({
      where: { id },
      data: {
        approved: true,
        updatedById: user?.id,
      },
    })
    revalidatePath("/manual")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function addManual(categoryIdOrData: any, title?: string) {
  if (typeof categoryIdOrData === "string" && title) {
    return registryActions.addItem(categoryIdOrData, title)
  }

  const data = categoryIdOrData
  return registryActions.addItem(data.categoryId, data.title, {
    version: data.version || "1",
    issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
    location: data.location || "IMS",
    content: data.content,
    highlighted: data.highlighted || false,
    approved: data.approved || false,
  })
}

export async function editManual(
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
    await prisma.manual.update({
      where: { id },
      data: {
        ...data,
        updatedById: user?.id,
      },
    })
    revalidatePath(`/manual/${id}`)
    revalidatePath("/manual")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
