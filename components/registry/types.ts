export interface RegistryItem {
  id: string
  title: string
  version?: string
  // Primary date displayed in the 3rd column (e.g., issueDate, reviewDate)
  date?: string | Date
  // Secondary info displayed in the 4th column (e.g., location, department)
  meta?: string
  highlighted: boolean
  approved: boolean
  archived: boolean
  order?: number
}

export interface RegistryCategory {
  id: string
  title: string
  highlighted: boolean
  items: RegistryItem[]
  order?: number
  archived?: boolean
}

export interface RegistrySection {
  id: string
  title: string
  categories: RegistryCategory[]
}

export type SortType = "name" | "date"
export type SortDirection = "asc" | "desc"

export interface RegistryActionHandlers {
  onMove: (entryId: string, newSectionId: string, newCategoryId: string) => Promise<boolean>
  onArchive: (id: string, type: "item" | "category") => Promise<void>
  onUnarchive: (id: string, type: "item" | "category") => Promise<void>
  onDelete: (id: string, type: "item" | "category") => Promise<void>
  onApprove: (id: string) => Promise<void>
  onHighlight: (id: string, type: "item" | "category") => Promise<void>
  onReorder: (id: string, type: "item" | "category", newIndex: number) => Promise<void>
}
