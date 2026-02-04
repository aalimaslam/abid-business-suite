"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import RegistryPage from "./registry-page"
import { RegistryCategory, RegistrySection, ActionResponse } from "./types"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface BaseRegistryClientProps {
  title: string
  categories: any[]
  canEdit: boolean
  canDelete: boolean
  showArchived: boolean
  currentSort?: string

  // Configuration
  moveSectionId: string
  moveItemType: string
  detailRoutePrefix: string

  // Actions
  actions: {
    toggleHighlight: (id: string, type: "item" | "category") => Promise<ActionResponse>
    archiveItem: (id: string, type: "item" | "category") => Promise<ActionResponse>
    unarchiveItem: (id: string, type: "item" | "category") => Promise<ActionResponse>
    deleteItem: (id: string, type: "item" | "category") => Promise<ActionResponse>
    reorderItem: (id: string, type: "item" | "category", newIndex: number) => Promise<ActionResponse>
    // Optional
    approveItem?: (id: string) => Promise<ActionResponse>
  }

  // Dialogs and Buttons
  addCategoryDialog: React.ReactNode
  renderAddItemDialog: (categoryId: string) => React.ReactNode
  renderEditCategoryDialog: (category: any) => React.ReactNode

  // Customization
  headers?: {
    second: string
    third: string
    fourth: string
  }

  // Data Mapping
  mapItem: (item: any) => any
}

export default function BaseRegistryClient({
  title,
  categories,
  canEdit,
  canDelete,
  showArchived,
  currentSort,
  moveSectionId,
  moveItemType,
  detailRoutePrefix,
  actions,
  addCategoryDialog,
  renderAddItemDialog,
  renderEditCategoryDialog,
  headers,
  mapItem
}: BaseRegistryClientProps) {
  const router = useRouter()
  const [sections, setSections] = useState<RegistrySection[]>([])

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const response = await fetch("/api/sections")
        if (response.ok) {
          const data = await response.json()
          setSections(data)
        }
      } catch (error) {
        console.error("Error fetching sections:", error)
      }
    }
    fetchSections()
  }, [])

  const registryCategories: RegistryCategory[] = useMemo(() => {
    return categories.map((cat) => ({
      id: cat.id,
      title: cat.title,
      highlighted: cat.highlighted,
      archived: cat.archived,
      items: (cat.items || cat.policies || cat.certificates || cat.procedures || cat.manuals || cat.coshhs || cat.forms || cat.riskAssessments || cat.correctiveActions || cat.jobDescriptions || cat.workInstructions || cat.technicalFiles || cat.hseGuidances || cat.environmentalGuidances || cat.registers || cat.customSections || []).map(mapItem),
    }))
  }, [categories, mapItem])

  const createActions = (categoryId: string) => ({
    onMove: async (entryId: string, newSectionId: string, newCategoryId: string) => {
      try {
        const response = await fetch("/api/entries/move", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entryId, currentSectionId: moveSectionId, newSectionId, newCategoryId }),
        })
        if (!response.ok) throw new Error("Failed to move")
        router.refresh()
        return true
      } catch (e) {
        console.error(e)
        return false
      }
    },
    onArchive: async (id: string, type: "item" | "category") => {
      const res = await actions.archiveItem(id, type)
      if (res.success) router.refresh()
      else alert(res.error)
    },
    onUnarchive: async (id: string, type: "item" | "category") => {
      const res = await actions.unarchiveItem(id, type)
      if (res.success) router.refresh()
      else alert(res.error)
    },
    onDelete: async (id: string, type: "item" | "category") => {
      const res = await actions.deleteItem(id, type)
      if (res.success) router.refresh()
      else alert(res.error)
    },
    onApprove: async (id: string) => {
      if (actions.approveItem) {
        const res = await actions.approveItem(id)
        if (res.success) router.refresh()
        else alert(res.error)
      }
    },
    onHighlight: async (id: string, type: "item" | "category") => {
      const res = await actions.toggleHighlight(id, type)
      if (res.success) router.refresh()
      else alert(res.error)
    },
    onReorder: async (id: string, type: "item" | "category", newIndex: number) => {
      const res = await actions.reorderItem(id, type, newIndex)
      if (res.success) router.refresh()
      else alert(res.error)
    }
  })

  return (
    <RegistryPage
      title={title}
      categories={registryCategories}
      sections={sections}
      canEdit={canEdit}
      canDelete={canDelete}
      showArchived={showArchived}
      currentSort={currentSort}
      moveSectionId={moveSectionId}
      moveItemType={moveItemType}
      detailRoutePrefix={detailRoutePrefix}
      createCategoryActions={(id) => createActions(id) as any}
      createItemActions={(id) => createActions(id) as any}
      headers={headers}
      addCategoryDialog={addCategoryDialog}
      renderAddButton={() => (
        <Button asChild>
          <Link href={`${detailRoutePrefix}/new`}>Add New</Link>
        </Button>
      )}
      renderEditCategoryDialog={renderEditCategoryDialog}
      renderAddItemDialog={renderAddItemDialog}
    />
  )
}
