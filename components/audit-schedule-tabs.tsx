"use client"

import { Tabs } from "@/components/ui/tabs"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

interface AuditScheduleTabsProps {
  defaultTab: string
  children: React.ReactNode
}

export function AuditScheduleTabs({ defaultTab, children }: AuditScheduleTabsProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(defaultTab)

  // Sync with URL search param
  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab) {
      setActiveTab(tab)
    }
  }, [searchParams])

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    // Update URL without full refresh if possible, but router.push is standard
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", value)
    router.push(`/audit-schedule?${params.toString()}`)
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="p-4">
      {children}
    </Tabs>
  )
}
