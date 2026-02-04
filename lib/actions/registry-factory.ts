import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getUser } from "@/lib/auth"
import { ActionResponse, withPermission } from "./utils"

export type RegistryModelType =
  | "policy"
  | "procedure"
  | "manual"
  | "certificate"
  | "form"
  | "coshh"
  | "correctiveAction"
  | "businessContinuity"
  | "managementReview"
  | "jobDescription"
  | "workInstruction"
  | "riskAssessment"
  | "register"
  | "hseGuidance"
  | "technicalFile"
  | "environmentalGuidance"
  | "customSection"

export interface RegistryActionOptions {
  model: RegistryModelType
  categoryModel: string
  revalidatePath: string
  permissionSystemId: string
}

export function createRegistryActions(options: RegistryActionOptions) {
  const { model, categoryModel, revalidatePath: path, permissionSystemId } = options

  const getDelegate = () => (prisma as any)[model]
  const getCategoryDelegate = () => (prisma as any)[categoryModel]

  return {
    toggleHighlight: async (id: string, type: "item" | "category"): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        const delegate = type === "item" ? getDelegate() : getCategoryDelegate()

        const item = await delegate.findUnique({
          where: { id },
          select: { highlighted: true },
        })

        await delegate.update({
          where: { id },
          data: {
            highlighted: !item?.highlighted,
            ...(type === "item" ? { updatedById: user?.id } : {}),
          },
        })

        revalidatePath(path)
        return { success: true }
      })
    },

    archiveItem: async (id: string, type: "item" | "category"): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        if (type === "item") {
          await getDelegate().update({
            where: { id },
            data: {
              archived: true,
              updatedById: user?.id,
            },
          })
        } else {
          await getCategoryDelegate().update({
            where: { id },
            data: { archived: true },
          })
          // Also archive all items in this category
          await getDelegate().updateMany({
            where: { categoryId: id },
            data: {
              archived: true,
              updatedById: user?.id,
            },
          })
        }

        revalidatePath(path)
        return { success: true }
      })
    },

    unarchiveItem: async (id: string, type: "item" | "category"): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        if (type === "item") {
          await getDelegate().update({
            where: { id },
            data: {
              archived: false,
              updatedById: user?.id,
            },
          })
        } else {
          await getCategoryDelegate().update({
            where: { id },
            data: { archived: false },
          })
          // Also unarchive all items in this category
          await getDelegate().updateMany({
            where: { categoryId: id },
            data: { archived: false },
          })
        }

        revalidatePath(path)
        return { success: true }
      })
    },

    deleteItem: async (id: string, type: "item" | "category"): Promise<ActionResponse> => {
      return withPermission("delete", permissionSystemId, async () => {
        if (type === "item") {
          // Some models have versions that need to be deleted first
          // This is a bit tricky generically.
          // For now, we assume cascade delete or handle specific models if needed.
          // Most models in this schema don't have cascade delete set up for versions in the Prisma file

          const versionModel = `${model}Version`
          if ((prisma as any)[versionModel]) {
            await (prisma as any)[versionModel].deleteMany({
              where: { [model + 'Id']: id }
            })
          }

          await getDelegate().delete({ where: { id } })
        } else {
          // Delete all items in category first (and their versions)
          const items = await getDelegate().findMany({
            where: { categoryId: id },
            select: { id: true }
          })

          const itemIds = items.map((i: any) => i.id)
          const versionModel = `${model}Version`

          if ((prisma as any)[versionModel]) {
            await (prisma as any)[versionModel].deleteMany({
              where: { [model + 'Id']: { in: itemIds } }
            })
          }

          await getDelegate().deleteMany({ where: { categoryId: id } })
          await getCategoryDelegate().delete({ where: { id } })
        }

        revalidatePath(path)
        return { success: true }
      })
    },

    reorderItem: async (id: string, type: "item" | "category", newPosition: number): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        const delegate = type === "item" ? getDelegate() : getCategoryDelegate()

        const item = await delegate.findUnique({
          where: { id },
          select: { order: true, ...(type === "item" ? { categoryId: true } : {}) },
        })

        if (!item) throw new Error("Item not found")

        const whereClause = {
          ...(type === "item" ? { categoryId: item.categoryId } : {}),
          archived: false,
          ...(user?.role !== 'admin' ? { organizationId: user?.organizationId } : {})
        }

        const allItems = await delegate.findMany({
          where: whereClause,
          orderBy: { order: "asc" },
          select: { id: true, order: true },
        })

        const currentPosition = allItems.findIndex((i: any) => i.id === id)
        if (currentPosition === -1 || newPosition === currentPosition) return { success: true }

        const reordered = [...allItems]
        const [moved] = reordered.splice(currentPosition, 1)
        reordered.splice(newPosition, 0, moved)

        const updatePromises = reordered.map((item: any, index: number) =>
          delegate.update({
            where: { id: item.id },
            data: {
              order: index + 1,
              ...(item.id === id && type === "item" ? { updatedById: user?.id } : {}),
            },
          })
        )

        await Promise.all(updatePromises)
        revalidatePath(path)
        return { success: true }
      })
    },

    addCategory: async (title: string): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        const highestOrder = await getCategoryDelegate().findFirst({
          where: {
            ...(user?.role !== 'admin' ? { organizationId: user?.organizationId } : {})
          },
          orderBy: { order: "desc" },
          select: { order: true },
        })

        const newOrder = (highestOrder?.order || 0) + 1

        const category = await getCategoryDelegate().create({
          data: {
            title,
            order: newOrder,
            organizationId: user?.organizationId
          },
        })

        revalidatePath(path)
        return { success: true, data: category }
      })
    },

    editCategory: async (id: string, title: string): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        await getCategoryDelegate().update({
          where: { id },
          data: { title },
        })

        revalidatePath(path)
        return { success: true }
      })
    },

    // Unified add item (basic version)
    addItem: async (categoryId: string, title: string, extraData: any = {}): Promise<ActionResponse> => {
      return withPermission("edit", permissionSystemId, async () => {
        const user = await getUser()
        const highestOrder = await getDelegate().findFirst({
          where: {
            categoryId,
            ...(user?.role !== 'admin' ? { organizationId: user?.organizationId } : {})
          },
          orderBy: { order: "desc" },
          select: { order: true },
        })

        const newOrder = (highestOrder?.order || 0) + 1

        const item = await getDelegate().create({
          data: {
            title,
            order: newOrder,
            categoryId,
            createdById: user?.id,
            organizationId: user?.organizationId,
            version: "1",
            issueDate: new Date(),
            location: "IMS", // Default
            ...extraData
          },
        })

        revalidatePath(path)
        return { success: true, data: item }
      })
    }
  }
}
