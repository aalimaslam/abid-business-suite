"use client"

import { useState, useEffect } from "react"
import { Archive, RefreshCw, X, ChevronDown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { SortButtons, SortType, SortDirection } from "@/components/ui/sort-buttons"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable"
import {
  RegistryCategory,
  RegistryItem,
  RegistrySection,
  RegistryActionHandlers,
} from "./types"
import { SortableRegistryItem } from "./registry-item"
import RegistryItemRow from "./registry-item"

interface RegistryCategoryProps {
  category: RegistryCategory
  actions: RegistryActionHandlers
  canEdit: boolean
  canDelete: boolean
  isArchived: boolean
  sections: RegistrySection[]
  moveSectionId: string
  moveItemType: string
  detailRoutePrefix: string
  isLoading: boolean
  editCategoryDialog: React.ReactNode
  addItemDialog: React.ReactNode
  headers?: {
    second: string
    third: string
    fourth: string
  }
}

export default function RegistryCategorySection({
  category,
  actions,
  canEdit,
  canDelete,
  isArchived,
  sections,
  moveSectionId,
  moveItemType,
  detailRoutePrefix,
  isLoading,
  editCategoryDialog,
  addItemDialog,
  headers = { second: "Version", third: "Date", fourth: "Location" },
}: RegistryCategoryProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [sortType, setSortType] = useState<SortType>("name")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [items, setItems] = useState<RegistryItem[]>(category.items || [])
  const [loadingState, setLoadingState] = useState<{
    archive?: boolean
    delete?: boolean
    highlight?: boolean
  }>({})

  useEffect(() => {
    setItems(category.items || [])
  }, [category.items])

  useEffect(() => {
    const sorted = [...items]
    if (sortType === "name") {
      sorted.sort((a, b) =>
        sortDirection === "asc"
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title)
      )
    } else {
      sorted.sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0
        const dateB = b.date ? new Date(b.date).getTime() : 0
        return sortDirection === "asc" ? dateA - dateB : dateB - dateA
      })
    }
    setItems(sorted)
  }, [sortType, sortDirection])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = async (event: any) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = items.findIndex(i => i.id === active.id)
    const newIndex = items.findIndex(i => i.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const newOrder = arrayMove(items, oldIndex, newIndex)
    setItems(newOrder)

    try {
      await actions.onReorder(active.id, "item", newIndex)
    } catch {
      setItems(category.items || [])
      alert("Reordering failed. Try again.")
    }
  }

  const handleAction = async (
    key: "archive" | "delete" | "highlight",
    fn: () => Promise<void>
  ) => {
    setLoadingState(p => ({ ...p, [key]: true }))
    try {
      await fn()
    } finally {
      setLoadingState(p => ({ ...p, [key]: false }))
    }
  }

  return (
    <div className="relative rounded-xl border bg-background shadow-sm overflow-hidden">
      {/* Accent bar */}
      {category.highlighted && (
        <span className="absolute left-0 top-0 h-full w-1 bg-yellow-400" />
      )}

      {/* Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          flex items-center justify-between px-4 py-3 cursor-pointer
          transition-all
          hover:bg-gradient-to-r hover:from-indigo-50/70 hover:to-cyan-50/70
          ${isExpanded ? "bg-indigo-50/50" : ""}
        `}
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          <ChevronDown
            className={`h-4 w-4 text-indigo-500 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-800">
                {category.title}
              </h3>

              {category.highlighted && (
                <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 border border-yellow-200">
                  <Star className="h-3 w-3" />
                  Highlighted
                </span>
              )}

              {isArchived && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">
                  Archived
                </span>
              )}
            </div>

            <p className="text-xs text-gray-500">
              {items.length} items
            </p>
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <div
            className="flex items-center gap-1"
            onClick={e => e.stopPropagation()}
          >
            {!isArchived && (
              <>
                <SortButtons
                  sortType={sortType}
                  sortDirection={sortDirection}
                  onSortChange={(t, d) => {
                    setSortType(t)
                    setSortDirection(d)
                  }}
                />
                {editCategoryDialog}
                {addItemDialog}
              </>
            )}

            {/* Archive / Restore */}
            <Button
              size="icon"
              variant="ghost"
              className="text-orange-500 hover:bg-orange-100"
              disabled={loadingState.archive}
              onClick={() =>
                handleAction(
                  "archive",
                  () =>
                    isArchived
                      ? actions.onUnarchive(category.id, "category")
                      : actions.onArchive(category.id, "category")
                )
              }
            >
              {loadingState.archive ? (
                <Spinner size="sm" />
              ) : isArchived ? (
                <RefreshCw className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
            </Button>

            {/* Highlight */}
            {!isArchived && (
              <Button
                size="icon"
                variant="ghost"
                className="text-yellow-500 hover:bg-yellow-100"
                disabled={loadingState.highlight}
                onClick={() =>
                  handleAction("highlight", () =>
                    actions.onHighlight(category.id, "category")
                  )
                }
              >
                <Star className="h-4 w-4" />
              </Button>
            )}

            {/* Delete */}
            {canDelete && (
              <Button
                size="icon"
                variant="ghost"
                className="text-red-500 hover:bg-red-100"
                disabled={loadingState.delete}
                onClick={() => {
                  if (
                    confirm(
                      "Delete this category and all items? This cannot be undone."
                    )
                  ) {
                    handleAction("delete", () =>
                      actions.onDelete(category.id, "category")
                    )
                  }
                }}
              >
                {loadingState.delete ? (
                  <Spinner size="sm" />
                ) : (
                  <X className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {isExpanded && items.length > 0 && (
        <div className="border-t">
          <div className="grid grid-cols-4 px-4 py-2 text-xs font-semibold text-gray-600 bg-gradient-to-r from-gray-50 to-gray-100">
            <div>Document</div>
            <div>{headers.second}</div>
            <div>{headers.third}</div>
            <div>{headers.fourth}</div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map(i => i.id)}
              strategy={verticalListSortingStrategy}
            >
              {items.map(item => (
                <SortableRegistryItem key={item.id} item={item}>
                  <RegistryItemRow
                    item={item}
                    categoryId={category.id}
                    categoryTitle={category.title}
                    actions={actions}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    isArchived={isArchived}
                    sections={sections}
                    moveSectionId={moveSectionId}
                    moveItemType={moveItemType}
                    detailRoutePrefix={detailRoutePrefix}
                    isLoading={isLoading}
                  />
                </SortableRegistryItem>
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  )
}
