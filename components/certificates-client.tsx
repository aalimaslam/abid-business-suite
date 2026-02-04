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
  addCertificate,
  addCategory,
  editCategory,
  approveCertificate,
} from "@/app/actions/certificate-actions"
import BaseRegistryClient from "@/components/registry/base-registry-client"
import { RegistryCategory } from "@/components/registry/types"

interface CertificatesProps {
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

function AddCertificateDialog({
  categoryId,
}: {
  categoryId: string
}) {
  const router = useRouter()
  return (
     <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-6 w-6 p-0 bg-blue-600 text-white border-none flex items-center justify-center rounded-full">
           <Plus className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Certificate</DialogTitle>
        </DialogHeader>
         <form action={async (formData) => {
             const title = formData.get("title") as string
             if(title) {
                 const result = await addCertificate(categoryId, title)
                 if (result.success) {
                    router.refresh()
                 }
             }
         }}>
             <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" placeholder="Title" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit">Add</Button>
              </div>
         </form>
      </DialogContent>
    </Dialog>
  )
}

export default function CertificatesClient({
  categories,
  canEdit,
  canDelete,
  showArchived,
  currentSort,
}: CertificatesProps) {
  return (
    <BaseRegistryClient
      title="Certificates"
      categories={categories}
      canEdit={canEdit}
      canDelete={canDelete}
      showArchived={showArchived}
      currentSort={currentSort}
      moveSectionId="certificates"
      moveItemType="certificate"
      detailRoutePrefix="/certificate"
      actions={{
        toggleHighlight,
        archiveItem,
        unarchiveItem,
        deleteItem,
        reorderItem,
        approveItem: approveCertificate,
      }}
      headers={{ second: "Version", third: "Issue Date", fourth: "Location" }}
      addCategoryDialog={<AddCategoryDialog />}
      renderEditCategoryDialog={(cat) => <EditCategoryDialog category={cat} />}
      renderAddItemDialog={(catId) => (
         <AddCertificateDialog categoryId={catId} />
      )}
      mapItem={(c: any) => ({
        id: c.id,
        title: c.title,
        version: c.version,
        date: c.issueDate,
        meta: c.location,
        highlighted: c.highlighted,
        approved: c.approved,
        archived: c.archived || false,
      })}
    />
  )
}
