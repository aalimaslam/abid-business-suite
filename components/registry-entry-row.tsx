"use client"

import { useState } from "react"
import Link from "next/link"
import { FileText, Check, X, Archive, RefreshCw, GripVertical, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import MoveEntryDialog from "@/components/move-entry-dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { AskAIDialog } from "@/components/ask-ai-dialog"

interface RegistryEntryRowProps {
  item: {
    id: string
    title: string
    highlighted?: boolean
    approved?: boolean
    archived?: boolean
    [key: string]: any
  }
  category?: {
    id: string
    title: string
  }
  sections?: any[]
  
  // Configuration
  viewUrlPrfix?: string
  columns?: React.ReactNode[]
  
  // Permissions
  canEdit?: boolean
  canDelete?: boolean
  isArchived?: boolean
  
  // Handlers
  onMove?: (entryId: string, newSectionId: string, newCategoryId: string) => Promise<boolean | void>
  onArchive?: (id: string) => Promise<void>
  onUnarchive?: (id: string) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  onApprove?: (id: string, currentApproved?: boolean) => Promise<void>
  onHighlight?: (id: string) => Promise<void>
  
  // Drag and drop props passed from parent wrapper
  dragHandleProps?: any
  
  // Optional slots
  prefix?: React.ReactNode
  badges?: React.ReactNode
  aiContext?: string | null
}

export function RegistryEntryRow({
  item,
  category,
  sections,
  viewUrlPrfix,
  columns = [],
  canEdit,
  canDelete,
  isArchived,
  onMove,
  onArchive,
  onUnarchive,
  onDelete,
  onApprove,
  onHighlight,
  dragHandleProps,
  prefix,
  badges,
  aiContext
}: RegistryEntryRowProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null)

  // Use either the item's archived status or the passed prop
  const itemArchived = item.archived ?? isArchived

  const handleAction = async (actionName: string, actionFn: () => Promise<any>) => {
    if (loadingAction) return
    setLoadingAction(actionName)
    try {
      await actionFn()
    } catch (error) {
      console.error(`Error performing ${actionName}:`, error)
    } finally {
      setLoadingAction(null)
    }
  }

  return (
    <TooltipProvider delayDuration={300}>
      {
        viewUrlPrfix && (
          <Link 
                href={`${viewUrlPrfix}/${item.id}`} 
              >
      <div 
        className={`group grid gap-4 p-3 px-4 border-b border-slate-100 items-center transition-all duration-200 hover:bg-slate-50/80 hover:shadow-sm ${item.highlighted ? "bg-yellow-50/60 hover:bg-yellow-50" : "bg-white"}`}
        style={{
          gridTemplateColumns: `minmax(300px, 2fr) ${columns.length > 0 ? `repeat(${columns.length}, minmax(100px, 1fr))` : ""} minmax(100px, auto)`
        }}
      >
        
        {/* Title Column (Always first) */}
        <div className="flex items-center gap-3 min-w-0 overflow-hidden">
          {prefix}
          
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="p-1.5 rounded-md bg-slate-50 text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-colors">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              </div>
            </TooltipTrigger>
            <TooltipContent>Document</TooltipContent>
          </Tooltip>

          <div className="flex flex-col min-w-0">
            {viewUrlPrfix ? (
              <Link 
                href={`${viewUrlPrfix}/${item.id}`} 
                className="text-slate-900 font-medium hover:text-blue-600 hover:underline truncate text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-sm"
                title={item.title}
              >
                {item.title}
              </Link>
            ) : (
              <span className="text-slate-900 font-medium truncate text-sm" title={item.title}>
                {item.title}
              </span>
            )}
          </div>

            {item.approved && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                <Check className="w-3 h-3 mr-0.5" /> Approved
              </span>
            )}
            {badges}
        </div>

        {/* Dynamic Columns */}
        {columns.map((col, idx) => (
          <div key={idx} className="text-sm text-slate-500 truncate font-medium">
            {col}
          </div>
        ))}

        {/* Actions Column (Always last) */}
        <div
          className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <AskAIDialog
            documentTitle={item.title}
            documentContent={aiContext ?? null}
          />

          {canEdit && (
            <>
              {/* Move Handle */}
              {!itemArchived && onMove && category && sections && (
                 <div className="flex items-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-8 w-8 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 hover:bg-slate-100" {...dragHandleProps}>
                           <GripVertical className="h-4 w-4" aria-hidden="true" />
                         </Button>
                      </TooltipTrigger>
                      <TooltipContent>Drag to reorder</TooltipContent>
                    </Tooltip>

                    <MoveEntryDialog
                      entryId={item.id}
                      entryType="entry"
                      currentSectionId="default"
                      currentCategoryId={category.id}
                      sections={sections}
                      isLoading={false}
                      onMove={async (newSectionId, newCategoryId) => {
                        await handleAction('move', async () => onMove(item.id, newSectionId, newCategoryId))
                      }}
                    />
                 </div>
              )}

              {/* Action Buttons Group */}
              <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                {/* Archive / Unarchive */}
                {itemArchived ? (
                  onUnarchive && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 rounded-none border-r border-slate-100 last:border-0"
                            disabled={loadingAction === 'unarchive'}
                            onClick={() => handleAction('unarchive', () => onUnarchive(item.id))}
                            >
                            {loadingAction === 'unarchive' ? <Loader size="xs" /> : <RefreshCw className="h-3.5 w-3.5" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Unarchive</TooltipContent>
                    </Tooltip>
                  )
                ) : (
                  onArchive && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:bg-slate-50 hover:text-slate-700 rounded-none border-r border-slate-100 last:border-0"
                            disabled={loadingAction === 'archive'}
                            onClick={() => handleAction('archive', () => onArchive(item.id))}
                            >
                            {loadingAction === 'archive' ? <Loader size="xs" /> : <Archive className="h-3.5 w-3.5" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Archive</TooltipContent>
                    </Tooltip>
                  )
                )}

                {/* Highlight */}
                {!itemArchived && onHighlight && (
                   <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`h-8 w-8 rounded-none border-r border-slate-100 last:border-0 hover:bg-amber-50 ${item.highlighted ? "text-amber-500 bg-amber-50" : "text-slate-300 hover:text-amber-500"}`}
                                disabled={loadingAction === 'highlight'}
                                onClick={() => handleAction('highlight', () => onHighlight(item.id))}
                            >
                                {loadingAction === 'highlight' ? <Loader size="xs" /> : <div className={`h-2.5 w-2.5 rounded-full ${item.highlighted ? "bg-amber-500 ring-2 ring-amber-200" : "bg-slate-300 group-hover:bg-slate-400"}`} />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{item.highlighted ? "Remove Highlight" : "Highlight"}</TooltipContent>
                   </Tooltip>
                )}

                {/* Approve */}
                {!itemArchived && onApprove && (
                   <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`h-8 w-8 rounded-none border-r border-slate-100 last:border-0 hover:bg-emerald-50 ${item.approved ? "text-emerald-600 bg-emerald-50" : "text-slate-300 hover:text-emerald-600"}`}
                                disabled={loadingAction === 'approve'}
                                onClick={() => handleAction('approve', () => onApprove(item.id, item.approved))}
                            >
                                {loadingAction === 'approve' ? <Loader size="xs" /> : <Check className="h-3.5 w-3.5" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{item.approved ? "Revoke Approval" : "Approve"}</TooltipContent>
                   </Tooltip>
                )}

                {/* Delete */}
                {canDelete && onDelete && (
                  <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-slate-300 hover:bg-red-50 hover:text-red-600 rounded-none border-l border-slate-100"
                                disabled={loadingAction === 'delete'}
                                onClick={async () => {
                                    if (confirm("Are you sure you want to delete this item? This action cannot be undone.")) {
                                        await handleAction('delete', () => onDelete(item.id))
                                    }
                                }}
                            >
                                {loadingAction === 'delete' ? <Loader size="xs" /> : <X className="h-3.5 w-3.5" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                   </Tooltip>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      </Link>
      )
      }
    </TooltipProvider>
  )
}
