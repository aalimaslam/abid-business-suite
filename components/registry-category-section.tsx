"use client"

import { useState } from "react"
import { Archive, ChevronDown, ChevronRight, Edit, Loader as LoaderIcon, MoreHorizontal, Plus, RefreshCw, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

interface RegistryCategorySectionProps {
  category: {
    id: string
    title: string
    highlighted?: boolean
    archived?: boolean
    itemsCount?: number
  }
  
  // State
  isExpanded?: boolean
  defaultExpanded?: boolean
  
  // Actions
  onToggleExpand?: (isExpanded: boolean) => void
  onArchive?: () => Promise<void>
  onUnarchive?: () => Promise<void>
  onDelete?: () => Promise<void>
  onHighlight?: () => Promise<void>
  onEdit?: () => void // Opens edit dialog
  
  // Permissions
  canEdit?: boolean
  canDelete?: boolean
  
  // Content
  children: React.ReactNode
  
  // Extra slots
  actions?: React.ReactNode // For sort buttons, add item buttons etc.
}

export function RegistryCategorySection({
  category,
  defaultExpanded = false,
  onToggleExpand,
  onArchive,
  onUnarchive,
  onDelete,
  onHighlight,
  onEdit,
  canEdit,
  canDelete,
  children,
  actions
}: RegistryCategorySectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const [loadingAction, setLoadingAction] = useState<string | null>(null)

  const toggleExpand = () => {
    const newState = !isExpanded
    setIsExpanded(newState)
    onToggleExpand?.(newState)
  }

  const handleAction = async (actionName: string, actionFn?: () => Promise<void>) => {
    if (loadingAction || !actionFn) return
    
    // We assume actionFn includes necessary confirmations.
    
    setLoadingAction(actionName)
    try {
      await actionFn()
    } catch (error) {
      console.error(`Error performing ${actionName}:`, error)
    } finally {
      setLoadingAction(null)
    }
  }

  // Brand color background for header
  let headerClass = "bg-[#2d1e3e] border-l-4 border-[#4a3b5b]" // Brand darker purple
  let titleClass = "text-white"
  let iconClass = "text-white/70 hover:text-white"
  let badgeClass = "bg-white/10 text-white hover:bg-white/20 border-none"
  
  if (category.highlighted) {
    headerClass = "bg-amber-600 border-l-4 border-amber-800" // Distinct highlight color
    titleClass = "text-white"
    iconClass = "text-white/80 hover:text-white"
    badgeClass = "bg-white/20 text-white hover:bg-white/30 border-none"
  }
  
  if (category.archived) {
    headerClass = "bg-slate-100 border-l-4 border-slate-300"
    titleClass = "text-slate-500 line-through"
    iconClass = "text-slate-400"
    badgeClass = "bg-slate-200 text-slate-500 border-slate-300"
  }

  return (
    <div className={`mb-6 rounded-lg border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 ${category.highlighted ? "shadow-md ring-1 ring-amber-100" : ""}`}>
      {/* Header */}
      <div 
        className={`flex items-center justify-between p-3 px-4 cursor-pointer select-none transition-colors ${headerClass}`}
        onClick={toggleExpand}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  type="button"
                  className={`flex items-center justify-center h-6 w-6 rounded-full hover:bg-white/10 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
                  aria-label={isExpanded ? "Collapse category" : "Expand category"}
                >
                  <ChevronRight className={`h-4 w-4 ${iconClass}`} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{isExpanded ? "Collapse" : "Expand"}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <h3 className={`font-semibold text-lg truncate ${titleClass}`}>
            {category.title}
          </h3>
          
          {category.itemsCount !== undefined && category.itemsCount > 0 && (
             <Badge variant="secondary" className={`ml-2 ${badgeClass}`}>
               {category.itemsCount}
             </Badge>
          )}

          {category.highlighted && !category.archived && (
            <Badge className="bg-amber-400 text-amber-900 border-none shadow-sm">
              Highlighted
            </Badge>
          )}
          
          {category.archived && (
            <Badge variant="outline" className="text-slate-500 border-slate-300">
              Archived
            </Badge>
          )}
        </div>

        {canEdit && (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {/* External Actions (Sort, Add, etc.) */}
            {actions && !category.archived && (
              <div className="flex items-center gap-1 mr-2 border-r border-white/20 pr-2">
                {actions}
              </div>
            )}
            
            {/* Direct Actions Buttons */}
            <TooltipProvider delayDuration={300}>
              {!category.archived && onEdit && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onEdit()}
                      className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit Category Name</TooltipContent>
                </Tooltip>
              )}

              {!category.archived && onHighlight && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleAction('highlight', onHighlight)}
                      className={`h-8 w-8 hover:bg-white/10 ${category.highlighted ? "text-amber-300 hover:text-amber-200" : "text-white/70 hover:text-white"}`}
                    >
                      {loadingAction === 'highlight' ? <LoaderIcon className="h-4 w-4 animate-spin"/> : <div className={`h-4 w-4 border-2 rounded-full ${category.highlighted ? "bg-amber-400 border-amber-400" : "border-current"}`} />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{category.highlighted ? "Remove Highlight" : "Highlight Category"}</TooltipContent>
                </Tooltip>
              )}
                
              {category.archived ? (
                onUnarchive && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleAction('unarchive', onUnarchive)}
                        className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                      >
                         {loadingAction === 'unarchive' ? <LoaderIcon className="h-4 w-4 animate-spin"/> : <RefreshCw className="h-4 w-4" />}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Unarchive Category</TooltipContent>
                  </Tooltip>
                )
              ) : (
                onArchive && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleAction('archive', onArchive)}
                        className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10"
                      >
                         {loadingAction === 'archive' ? <LoaderIcon className="h-4 w-4 animate-spin"/> : <Archive className="h-4 w-4" />}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Archive Category</TooltipContent>
                  </Tooltip>
                )
              )}
              
              {!category.archived && canDelete && onDelete && (
                <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleAction('delete', onDelete)}
                        className="h-8 w-8 text-red-300 hover:text-red-200 hover:bg-red-900/30"
                      >
                         {loadingAction === 'delete' ? <LoaderIcon className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Delete Category</TooltipContent>
                </Tooltip>
              )}
            </TooltipProvider>
          </div>
        )}
      </div>

      {/* Content */}
      <div 
        className={`bg-white transition-[max-height] duration-300 ease-in-out overflow-hidden ${isExpanded ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        {isExpanded && (
          <div className="">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
