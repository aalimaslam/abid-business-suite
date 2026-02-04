"use client"

import { useState, useEffect } from "react"
import { FileText, SortAsc, Archive } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  RegistryCategory,
  RegistrySection,
  RegistryActionHandlers,
} from "./types"
import RegistryCategorySection from "./registry-category"

interface RegistryPageProps {
  title: string
  categories: RegistryCategory[]
  sections: RegistrySection[]
  canEdit: boolean
  canDelete: boolean
  showArchived: boolean
  currentSort?: string

  moveSectionId: string
  moveItemType: string
  detailRoutePrefix: string

  createCategoryActions: (categoryId: string) => RegistryActionHandlers
  createItemActions: (categoryId: string) => RegistryActionHandlers

  addCategoryDialog: React.ReactNode
  renderAddButton: () => React.ReactNode
  renderEditCategoryDialog: (category: RegistryCategory) => React.ReactNode
  renderAddItemDialog: (categoryId: string) => React.ReactNode

  headers?: {
    second: string
    third: string
    fourth: string
  }
}

export default function RegistryPage({
  title,
  categories,
  sections,
  canEdit,
  canDelete,
  showArchived,
  currentSort,
  moveSectionId,
  moveItemType,
  detailRoutePrefix,
  createCategoryActions,
  createItemActions,
  addCategoryDialog,
  renderAddButton,
  renderEditCategoryDialog,
  renderAddItemDialog,
  headers,
}: RegistryPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (sections) setIsLoading(false)
  }, [sections])

  const toggleArchived = () => {
    const params = new URLSearchParams(searchParams?.toString() || "")
    showArchived
      ? params.delete("showArchived")
      : params.set("showArchived", "true")
    router.push(`${detailRoutePrefix}?${params.toString()}`)
  }

  const changeSort = (sort: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "")
    currentSort === sort ? params.delete("sort") : params.set("sort", sort)
    if (showArchived) params.set("showArchived", "true")
    router.push(`${detailRoutePrefix}?${params.toString()}`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="sticky top-0 z-10 mb-6 rounded-xl border bg-gradient-to-r from-indigo-50/70 to-cyan-50/70 backdrop-blur">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-4 py-4">
          {/* Title */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 flex items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                {title}
              </h1>
              {showArchived && (
                <div className="flex items-center gap-1 text-sm text-orange-600">
                  <Archive className="h-4 w-4" />
                  Viewing archived items
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Sort */}
            <div className="flex rounded-xl border bg-white shadow-sm p-1">
              <Button
                variant={currentSort === "name" ? "default" : "ghost"}
                size="sm"
                className={
                  currentSort === "name"
                    ? "bg-indigo-600 hover:bg-indigo-600 text-white"
                    : "text-gray-600"
                }
                onClick={() => changeSort("name")}
              >
                <SortAsc className="h-4 w-4 mr-1" />
                Name
              </Button>
              <Button
                variant={currentSort === "date" ? "default" : "ghost"}
                size="sm"
                className={
                  currentSort === "date"
                    ? "bg-indigo-600 hover:bg-indigo-600 text-white"
                    : "text-gray-600"
                }
                onClick={() => changeSort("date")}
              >
                <SortAsc className="h-4 w-4 mr-1" />
                Date
              </Button>
            </div>

            {/* Archive toggle */}
            <Button
              variant="outline"
              size="sm"
              className="border-orange-200 text-orange-700 hover:bg-orange-50"
              onClick={toggleArchived}
            >
              {showArchived ? "Show Active" : "Show Archived"}
            </Button>

            {/* Add actions */}
            {canEdit && (
              <>
                {addCategoryDialog}
                {renderAddButton()}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading && categories.length === 0 ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-20 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200"
            />
          ))}
        </div>
      ) : categories.length > 0 ? (
        <div className="space-y-6">
          {categories.map(category => (
            <RegistryCategorySection
              key={category.id}
              category={category}
              actions={createItemActions(category.id)}
              canEdit={canEdit}
              canDelete={canDelete}
              isArchived={showArchived}
              sections={sections}
              moveSectionId={moveSectionId}
              moveItemType={moveItemType}
              detailRoutePrefix={detailRoutePrefix}
              isLoading={isLoading}
              editCategoryDialog={renderEditCategoryDialog(category)}
              addItemDialog={renderAddItemDialog(category.id)}
              headers={headers}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-24 border rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100">
          <div className="h-14 w-14 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <FileText className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold text-gray-700">
            {showArchived ? "No archived items found" : "Nothing here yet"}
          </p>
          <p className="text-sm text-gray-500 mt-1 max-w-sm">
            {showArchived
              ? "Archived categories and items will appear here."
              : "Start by adding your first category or item to build your registry."}
          </p>
          {canEdit && !showArchived && (
            <div className="mt-6">{addCategoryDialog}</div>
          )}
        </div>
      )}
    </div>
  )
}
