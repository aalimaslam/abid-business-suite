"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Edit, Plus } from "lucide-react"
import {
  toggleHighlight,
  archiveItem,
  unarchiveItem,
  deleteItem,
  reorderItem,
  addForm,
  addCategory,
  editCategory,
  approveForm,
} from "@/app/actions/form-actions"
import BaseRegistryClient from "@/components/registry/base-registry-client"
import { RegistryCategory } from "@/components/registry/types"

interface FormsProps {
  categories: any[]
  canEdit: boolean
  canDelete: boolean
  showArchived: boolean
  currentSort?: string
}

function AddCategoryDialog() {
  const router = useRouter()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Add Category</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Category</DialogTitle>
        </DialogHeader>
        <form
          action={async (formData) => {
            const result = await addCategory(formData.get("title") as string)
            if (result.success) {
              router.refresh()
            }
          }}
        >
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Category Title</Label>
              <Input id="title" name="title" placeholder="Enter category title" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Add Category</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditCategoryDialog({ category }: { category: RegistryCategory }) {
  const router = useRouter()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-6 w-6 bg-gray-600 text-white border-none"
          aria-label={`Edit category ${category.title}`}
        >
          <Edit className="h-3 w-3" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <form
          action={async (formData) => {
            const result = await editCategory(category.id, formData.get("title") as string)
            if (result.success) {
              router.refresh()
            }
          }}
        >
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Category Title</Label>
              <Input id="title" name="title" defaultValue={category.title} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AddFormDialog({
  categoryId,
}: {
  categoryId: string
}) {
  const router = useRouter()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="h-6 w-6 bg-green-500 text-white border-none">
          <Plus className="h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Form</DialogTitle>
        </DialogHeader>
        <form
          action={async (formData) => {
            const title = formData.get("title") as string
            if (title) {
              const result = await addForm(categoryId, title)
              if (result.success) {
                router.refresh()
              }
            }
          }}
        >
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Form Title</Label>
              <Input id="title" name="title" placeholder="Enter form title" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Add Form</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function FormsClient({
  categories,
  canEdit,
  canDelete,
  showArchived,
  currentSort,
}: FormsProps) {
  return (
    <BaseRegistryClient
      title="Forms"
      categories={categories}
      canEdit={canEdit}
      canDelete={canDelete}
      showArchived={showArchived}
      currentSort={currentSort}
      moveSectionId="forms"
      moveItemType="form"
      detailRoutePrefix="/forms"
      actions={{
        toggleHighlight,
        archiveItem,
        unarchiveItem,
        deleteItem,
        reorderItem,
        approveItem: approveForm,
      }}
      addCategoryDialog={<AddCategoryDialog />}
      renderAddItemDialog={(catId) => <AddFormDialog categoryId={catId} />}
      renderEditCategoryDialog={(cat) => <EditCategoryDialog category={cat} />}
      headers={{ second: "Version", third: "Issue Date", fourth: "Location" }}
      mapItem={(p: any) => ({
        id: p.id,
        title: p.title,
        version: p.version,
        date: p.issueDate,
        meta: p.location,
        highlighted: p.highlighted,
        approved: p.approved,
        archived: p.archived,
      })}
    />
  )
}
