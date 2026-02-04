import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { hasPermission } from "@/lib/auth"
import { redirect } from "next/navigation"
import OrganizationsClient from "@/components/organizations-client"

const AVAILABLE_SYSTEMS = [
  { id: "manual", label: "Manual" },
  { id: "policies", label: "Policies" },
  { id: "procedures", label: "Procedures" },
  { id: "forms", label: "Forms" },
  { id: "certificate", label: "Certificates" },
  { id: "registers", label: "Registers" },
  { id: "business-continuity", label: "Business Continuity" },
  { id: "management-reviews", label: "Management Reviews" },
  { id: "job-descriptions", label: "Job Descriptions" },
  { id: "work-instructions", label: "Work Instructions" },
  { id: "risk-assessments", label: "Risk Assessments" },
  { id: "coshh", label: "COSHH" },
  { id: "technical-file", label: "Technical File" },
  { id: "audit-schedule", label: "Audit Schedule" },
  { id: "training", label: "Training" },
  { id: "improvement-register", label: "Improvement Register" },
  { id: "interested-parties", label: "Interested Parties" },
  { id: "organisational-context", label: "Organisational Context" },
  { id: "objectives", label: "Objectives" },
  { id: "maintenance", label: "Maintenance" },
  { id: "legal-register", label: "Legal Register" },
  { id: "ims-aspects-impacts", label: "IMS Aspects Impacts" },
  { id: "suppliers", label: "Suppliers" },
  { id: "energy-consumption", label: "Energy Consumption" },
]

export default async function OrganizationsPage() {
  const canManage = await hasPermission("manage_organizations")
  if (!canManage) redirect("/")

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Organizations</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
          <CardDescription>View and add organizations with specific module access</CardDescription>
        </CardHeader>
        <CardContent>
          <OrganizationsClient availableSystems={AVAILABLE_SYSTEMS} />
        </CardContent>
      </Card>
    </div>
  )
}
