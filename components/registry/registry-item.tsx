"use client"

import { useState } from "react"
import {
  FileText,
  GripVertical,
  Archive,
  RefreshCw,
  X,
  Check,
  Star,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import MoveEntryDialog from "@/components/move-entry-dialog"
import { RegistryItem, RegistrySection, RegistryActionHandlers } from "./types"

interface RegistryItemProps {
  item: RegistryItem
  categoryId: string
  categoryTitle: string
  actions: RegistryActionHandlers
  canEdit: boolean
  canDelete: boolean
  isArchived: boolean
  sections: RegistrySection[]
  moveSectionId: string
  moveItemType: string
  detailRoutePrefix: string
  isLoading: boolean
}

/* ---------------- Sortable Wrapper ---------------- */
export function SortableRegistryItem({
  item,
  children,
}: {
  item: RegistryItem
  children: React.ReactNode
}) {
  const { setNodeRef, transform, transition } = useSortable({ id: item.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      {children}
    </div>
  )
}

/* ---------------- Tooltip Helper ---------------- */
function IconTooltip({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" align="center">
        <span className="text-xs font-medium">{label}</span>
      </TooltipContent>
    </Tooltip>
  )
}

/* ---------------- Main Row ---------------- */
export default function RegistryItemRow({
  item,
  categoryId,
  actions,
  canEdit,
  canDelete,
  isArchived,
  sections,
  moveSectionId,
  moveItemType,
  detailRoutePrefix,
  isLoading,
}: RegistryItemProps) {
  const router = useRouter()
  const { attributes, listeners } = useSortable({ id: item.id })
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  const handleAction = async (key: string, fn: () => Promise<any>) => {
    setLoading((p) => ({ ...p, [key]: true }))
    try {
      await fn()
    } finally {
      setLoading((p) => ({ ...p, [key]: false }))
    }
  }

  const handleRowClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (
      target.closest("button") ||
      target.closest("a") ||
      target.closest("[role='dialog']") ||
      target.closest("[data-no-row-click]")
    ) {
      return
    }
    router.push(`${detailRoutePrefix}/${item.id}`)
  }

  return (
    <TooltipProvider delayDuration={150}>
      <div
        onClick={handleRowClick}
        className={`
          group relative grid grid-cols-4 items-center px-4 py-3
          border-b text-sm cursor-pointer transition-all
          hover:bg-gradient-to-r hover:from-indigo-50/60 hover:to-cyan-50/60
          ${item.highlighted ? "bg-yellow-50/70" : ""}
        `}
      >
        {/* Accent bar for highlighted */}
        {item.highlighted && (
          <span className="absolute left-0 top-0 h-full w-1 bg-yellow-400 rounded-r" />
        )}

        {/* Column 1: Title */}
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="h-4 w-4 text-indigo-500 shrink-0" />

          <Link
            href={`${detailRoutePrefix}/${item.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-gray-800 truncate hover:text-indigo-600 hover:underline"
          >
            {item.title}
          </Link>

          {item.approved && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
              Approved
            </span>
          )}
        </div>

        {/* Column 2: Version */}
        <div className="text-gray-500 font-medium">
          {item.version && (
            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-600">
              v{item.version}
            </span>
          )}
        </div>

        {/* Column 3: Date */}
        <div className="text-gray-500">
          {item.date ? new Date(item.date).toLocaleDateString() : "-"}
        </div>

        {/* Column 4: Meta + Actions */}
        <div className="flex items-center justify-between gap-2">
          <span
            className="truncate text-gray-500 max-w-[140px]"
            title={item.meta}
          >
            {item.meta}
          </span>

          {canEdit && (
            <div
              className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition"
              data-no-row-click
              onClick={(e) => e.stopPropagation()}
            >
              {!isArchived && (
                <>
                  {/* Drag */}
                  <IconTooltip label="Reorder">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-indigo-500 hover:bg-indigo-100 cursor-grab"
                      {...attributes}
                      {...listeners}
                    >
                      <GripVertical className="h-4 w-4" />
                    </Button>
                  </IconTooltip>

                  {/* Move */}
                  <IconTooltip label="Move item">
                    <div className="hover:bg-cyan-100 rounded-md">
                      <MoveEntryDialog
                        entryId={item.id}
                        entryType={moveItemType}
                        currentSectionId={moveSectionId}
                        currentCategoryId={categoryId}
                        sections={sections as any}
                        isLoading={isLoading}
                        onMove={async (s, c) => {
                          await actions.onMove(item.id, s, c)
                        }}
                      />
                    </div>
                  </IconTooltip>
                </>
              )}

              {/* Archive */}
              <IconTooltip label={isArchived ? "Restore" : "Archive"}>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-gray-500 hover:text-orange-600 hover:bg-orange-100"
                  disabled={loading.archive}
                  onClick={() =>
                    handleAction("archive", () =>
                      isArchived
                        ? actions.onUnarchive(item.id, "item")
                        : actions.onArchive(item.id, "item")
                    )
                  }
                >
                  {loading.archive ? (
                    <Spinner size="sm" />
                  ) : isArchived ? (
                    <RefreshCw className="h-4 w-4" />
                  ) : (
                    <Archive className="h-4 w-4" />
                  )}
                </Button>
              </IconTooltip>

              {/* Highlight */}
              {!isArchived && (
                <IconTooltip
                  label={
                    item.highlighted ? "Remove highlight" : "Highlight item"
                  }
                >
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:bg-yellow-100"
                    disabled={loading.highlight}
                    onClick={() =>
                      handleAction("highlight", () =>
                        actions.onHighlight(item.id, "item")
                      )
                    }
                  >
                    <Star
                      className={`h-4 w-4 ${
                        item.highlighted
                          ? "text-yellow-500"
                          : "text-yellow-400"
                      }`}
                    />
                  </Button>
                </IconTooltip>
              )}

              {/* Approve */}
              {!isArchived && (
                <IconTooltip
                  label={item.approved ? "Unapprove" : "Approve"}
                >
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:bg-green-100"
                    disabled={loading.approve}
                    onClick={() =>
                      handleAction("approve", () =>
                        actions.onApprove(item.id)
                      )
                    }
                  >
                    {loading.approve ? (
                      <Spinner size="sm" />
                    ) : (
                      <Check
                        className={`h-4 w-4 ${
                          item.approved
                            ? "text-green-600"
                            : "text-green-500"
                        }`}
                      />
                    )}
                  </Button>
                </IconTooltip>
              )}

              {/* Delete */}
              {canDelete && (
                <IconTooltip label="Delete">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-red-500 hover:bg-red-100"
                    disabled={loading.delete}
                    onClick={() => {
                      if (
                        confirm(
                          "Are you sure you want to delete this item? This action cannot be undone."
                        )
                      ) {
                        handleAction("delete", () =>
                          actions.onDelete(item.id, "item")
                        )
                      }
                    }}
                  >
                    {loading.delete ? (
                      <Spinner size="sm" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </Button>
                </IconTooltip>
              )}
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
