"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Copy, UserPlus, Edit, Trash2, Settings } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface System {
  id: string
  label: string
}

interface Org {
  id: string
  name: string
  slug: string
  allowedSystems: string[]
}

interface Props {
  availableSystems: System[]
}

export default function OrganizationsClient({ availableSystems }: Props) {
  const [orgs, setOrgs] = useState<Org[]>([])
  const [name, setName] = useState("")
  const [selectedSystems, setSelectedSystems] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Edit state
  const [editingOrg, setEditingOrg] = useState<Org | null>(null)
  const [editName, setEditName] = useState("")
  const [editSystems, setEditSystems] = useState<string[]>([])

  async function load() {
    try {
      const res = await fetch("/api/organizations")
      const data = await res.json()
      setOrgs(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function submit(e?: any) {
    e?.preventDefault()
    setError(null)
    if (!name.trim()) return setError("Name required")
    setLoading(true)
    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, allowedSystems: selectedSystems }),
      })
      if (!res.ok) {
        const body = await res.json()
        setError(body?.error || "Failed")
      } else {
        setName("")
        setSelectedSystems([])
        await load()
        toast.success("Organization created successfully")
      }
    } catch (err) {
      console.error(err)
      setError("Request failed")
    } finally {
      setLoading(false)
    }
  }

  const toggleSystem = (systemId: string) => {
    setSelectedSystems((prev) =>
      prev.includes(systemId) ? prev.filter((id) => id !== systemId) : [...prev, systemId]
    )
  }

  const toggleEditSystem = (systemId: string) => {
    setEditSystems((prev) =>
      prev.includes(systemId) ? prev.filter((id) => id !== systemId) : [...prev, systemId]
    )
  }

  const handleEdit = (org: Org) => {
    setEditingOrg(org)
    setEditName(org.name)
    setEditSystems(org.allowedSystems || [])
  }

  const saveEdit = async () => {
    if (!editingOrg) return
    setLoading(true)
    try {
      const res = await fetch(`/api/organizations/${editingOrg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, allowedSystems: editSystems }),
      })
      if (res.ok) {
        toast.success("Organization updated")
        setEditingOrg(null)
        await load()
      } else {
        toast.error("Failed to update")
      }
    } catch (err) {
      toast.error("Error")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this organization? This may fail if there is related data.")) return

    try {
      const res = await fetch(`/api/organizations/${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Organization deleted")
        await load()
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to delete")
      }
    } catch (err) {
      toast.error("Error")
    }
  }

  const copyPortalLink = (slug: string) => {
    const url = `${window.location.origin}/login/${slug}`
    navigator.clipboard.writeText(url)
    toast.success("Portal link copied to clipboard")
  }

  const handleInvite = async (org: Org) => {
    const email = window.prompt(`Invite admin for ${org.name}. Enter email:`)
    if (!email) return
    const adminName = window.prompt(`Enter admin name:`)
    if (!adminName) return

    try {
      const res = await fetch("/api/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: adminName,
          organizationId: org.id,
          systemId: "admin", // Special ID for organization admin
        }),
      })

      if (res.ok) {
        toast.success("Invitation sent successfully")
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to send invitation")
      }
    } catch (err) {
      toast.error("An error occurred")
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="space-y-4 mb-8 p-4 border rounded bg-muted/30">
        <div className="font-semibold text-lg">Create New Organization</div>
        <div className="flex gap-2">
          <Input placeholder="Organization name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" disabled={loading}>
            Create
          </Button>
        </div>

        <div>
          <Label className="text-sm font-medium mb-2 block">Allowed Modules</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {availableSystems.map((s) => (
              <div key={s.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`sys-${s.id}`}
                  checked={selectedSystems.includes(s.id)}
                  onCheckedChange={() => toggleSystem(s.id)}
                />
                <Label htmlFor={`sys-${s.id}`} className="text-xs cursor-pointer">
                  {s.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </form>

      {error && <div className="text-destructive mb-2">{error}</div>}

      <div className="font-semibold mb-4">Existing Organizations</div>
      <ul className="space-y-2">
        {orgs.map((o) => (
          <li key={o.id} className="flex justify-between items-center border p-4 rounded bg-card shadow-sm">
            <div className="space-y-1">
              <div className="font-bold">{o.name}</div>
              <div className="text-xs text-muted-foreground">ID: {o.id} | Slug: {o.slug}</div>
              <div className="text-xs text-muted-foreground flex flex-wrap gap-1 mt-1">
                {o.allowedSystems && o.allowedSystems.length > 0 ? (
                  o.allowedSystems.map((sysId) => {
                    const sys = availableSystems.find((s) => s.id === sysId)
                    return (
                      <span key={sysId} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">
                        {sys?.label || sysId}
                      </span>
                    )
                  })
                ) : (
                  <span className="text-destructive">No modules allowed</span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => copyPortalLink(o.slug)} title="Copy Portal Link">
                <Copy className="h-3.5 w-3.5" />
              </Button>

              <Button variant="outline" size="sm" onClick={() => handleInvite(o)} className="flex items-center gap-1">
                <UserPlus className="h-3.5 w-3.5" />
                Invite Admin
              </Button>

              <Dialog open={editingOrg?.id === o.id} onOpenChange={(open) => !open && setEditingOrg(null)}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(o)} className="flex items-center gap-1">
                    <Settings className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Organization</DialogTitle>
                    <DialogDescription>Modify settings for {o.name}</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-name">Name</Label>
                      <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Allowed Modules</Label>
                      <div className="grid grid-cols-2 gap-2 border p-3 rounded bg-muted/20">
                        {availableSystems.map((s) => (
                          <div key={s.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`edit-sys-${s.id}`}
                              checked={editSystems.includes(s.id)}
                              onCheckedChange={() => toggleEditSystem(s.id)}
                            />
                            <Label htmlFor={`edit-sys-${s.id}`} className="text-xs cursor-pointer">
                              {s.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setEditingOrg(null)}>Cancel</Button>
                    <Button onClick={saveEdit} disabled={loading}>Save Changes</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button variant="outline" size="sm" onClick={() => handleDelete(o.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>

              <Button variant="ghost" size="sm" asChild>
                <a href={`/organizations/${o.id}/admin`} className="text-primary">
                  Dashboard
                </a>
              </Button>
            </div>
          </li>
        ))}
        {orgs.length === 0 && <li className="text-center p-8 text-muted-foreground border border-dashed rounded">No organizations found</li>}
      </ul>
    </div>
  )
}
