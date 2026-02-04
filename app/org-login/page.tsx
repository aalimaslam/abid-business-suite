"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function OrgLoginPage() {
  const [orgs, setOrgs] = useState<any[]>([])
  const [selected, setSelected] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetch("/api/organizations")
      .then((r) => r.json())
      .then((data) => setOrgs(data))
      .catch(console.error)
  }, [])

  function submit(e?: any) {
    e?.preventDefault()
    if (!selected) return

    const selectedOrg = orgs.find(o => o.id === selected)
    if (selectedOrg) {
      router.push(`/login/${selectedOrg.slug}`)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md border rounded p-6 shadow">
        <h1 className="text-xl font-bold mb-4">Organization Login</h1>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Organization</label>
            <select className="w-full p-2 border rounded" value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Select organization...</option>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="flex justify-end">
            <Button type="submit">Login</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
