"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Calendar,
  Users,
  FileText,
  Target,
  PenTool,
  BarChart2,
  FileCheck,
  Scale,
  Truck,
  GraduationCap,
  BookOpen,
  ClipboardList,
  FileInput,
  Award,
  BarChart,
  Briefcase,
  FileIcon as FileDescription,
  FileWarning,
  AlertOctagon,
  FileCode,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
  AlertTriangle,
  HardHat,
  Settings
} from "lucide-react"
import DashboardCharts from "@/components/dashboard-charts"
import { toast } from "@/components/ui/use-toast"
import { format } from "date-fns"
import useSWR, { mutate } from "swr"
import Link from "next/link"
import CustomSectionDialog from "@/components/custom-section-dialog"
import { createElement } from "react"

export default function DashboardPage() {
  // State for date inputs
  const [startDate, setStartDate] = useState(format(new Date().setMonth(new Date().getMonth() - 1), "yyyy-MM-dd"))
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"))

  // State for chart data
  const fetcher = (url: string) => fetch(url).then(res => res.json())
  const { data: rootCauseData = [], isLoading: loadingRootCauses } = useSWR("/api/dashboard/root-causes", fetcher)
  const { data: achievementRateData = [], isLoading: loadingAchievementRates } = useSWR("/api/dashboard/achievement-rates", fetcher)
  const { data: costOfQualityData = [], isLoading: loadingCostOfQuality } = useSWR("/api/dashboard/cost-of-quality", fetcher)
  const loading = loadingRootCauses || loadingAchievementRates || loadingCostOfQuality

  const [customSections, setCustomSections] = useState<any[]>([])
  useEffect(() => {
    fetch("/api/custom-sections")
      .then(res => res.json())
      .then(data => setCustomSections(data))
  }, [])

  const navigationSections = [
    {
      title: "Core Management",
      description: "Essential business operations and compliance",
      color: "from-slate-700 to-slate-800",
      bgColor: "bg-slate-50",
      borderColor: "border-slate-200",
      icon: <Shield className="h-6 w-6" />,
      items: [
        { icon: <BookOpen className="h-5 w-5" />, label: "Manual", href: "/manual", description: "Company policies and procedures" },
        { icon: <FileText className="h-5 w-5" />, label: "Policies", href: "/policies", description: "Organizational policies" },
        { icon: <ClipboardList className="h-5 w-5" />, label: "Procedures", href: "/procedures", description: "Standard operating procedures" },
        { icon: <FileInput className="h-5 w-5" />, label: "Forms", href: "/forms", description: "Business forms and templates" },
        { icon: <Award className="h-5 w-5" />, label: "Certificates", href: "/certificate", description: "Certifications and licenses" },
      ]
    },
    {
      title: "Compliance & Risk",
      description: "Risk management and regulatory compliance",
      color: "from-blue-800 to-blue-900",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      icon: <TrendingUp className="h-6 w-6" />,
      items: [
        { icon: <Briefcase className="h-5 w-5" />, label: "Business Continuity", href: "/business-continuity", description: "Business continuity planning" },
        { icon: <Users className="h-5 w-5" />, label: "Management Reviews", href: "/management-reviews", description: "Management review processes" },
        { icon: <FileDescription className="h-5 w-5" />, label: "Job Descriptions", href: "/job-descriptions", description: "Role definitions and responsibilities" },
        { icon: <FileWarning className="h-5 w-5" />, label: "Work Instructions", href: "/work-instructions", description: "Detailed work procedures" },
        { icon: <AlertOctagon className="h-5 w-5" />, label: "Risk Assessments", href: "/risk-assessments", description: "Risk evaluation and mitigation" },
        { icon: <AlertOctagon className="h-5 w-5" />, label: "COSHH", href: "/coshh", description: "Control of substances hazardous to health" },
        { icon: <FileCode className="h-5 w-5" />, label: "Technical File", href: "/technical-file", description: "Technical documentation" },
        { icon: <AlertTriangle className="h-5 w-5" />, label: "IMS Aspects & Impacts", href: "/ims-aspects-impacts", description: "Environmental and H&S risk management" },
      ]
    },
    {
      title: "Registers & Records",
      description: "Documentation and record keeping",
      color: "from-green-700 to-green-800",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      icon: <BarChart className="h-6 w-6" />,
      items: [
        { icon: <Calendar className="h-5 w-5" />, label: "Audit Schedule", href: "/audit-schedule", description: "Audit planning and scheduling" },
        { icon: <Users className="h-5 w-5" />, label: "Interested Parties", href: "/interested-parties", description: "Stakeholder management" },
        { icon: <FileText className="h-5 w-5" />, label: "Organisational Context", href: "/organisational-context", description: "Organizational structure" },
        { icon: <Target className="h-5 w-5" />, label: "Objectives", href: "/objectives", description: "Strategic objectives and goals" },
        { icon: <PenTool className="h-5 w-5" />, label: "Maintenance", href: "/maintenance", description: "Maintenance schedules and records" },
        { icon: <BarChart2 className="h-5 w-5" />, label: "Improvement Register", href: "/improvement-register", description: "Continuous improvement tracking" },
        { icon: <FileCheck className="h-5 w-5" />, label: "Statement of Applicability", href: "/statement-of-applicability", description: "ISO compliance statements" },
        { icon: <Scale className="h-5 w-5" />, label: "Legal Register", href: "/legal-register", description: "Legal requirements and compliance" },
        { icon: <Truck className="h-5 w-5" />, label: "Suppliers", href: "/suppliers", description: "Supplier management and evaluation" },
        { icon: <GraduationCap className="h-5 w-5" />, label: "Training", href: "/training", description: "Training records and development" },
        { icon: <Zap className="h-5 w-5" />, label: "Energy Consumption", href: "/energy-consumption", description: "Track and analyze energy usage and environmental impact" },
      ]
    },
    {
      title: "Administration",
      description: "System administration and settings",
      color: "from-red-700 to-red-800",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      icon: <Settings className="h-6 w-6" />,
      items: [
        { icon: <Users className="h-5 w-5" />, label: "Permissions", href: "/admin/permissions", description: "User access management" },
      ]
    }
  ]

  const ICON_MAP = {
    FileText,
    BookOpen,
    ClipboardList,
    FileInput,
    Award,
    BarChart,
    AlertTriangle,
    Briefcase,
    Users,
    FileWarning,
    AlertOctagon,
    HardHat,
    FileCode,
  }

  function renderIcon(iconName: string, className: string) {
    const IconComponent = ICON_MAP[iconName as keyof typeof ICON_MAP] || FileText
    return createElement(IconComponent, { className })
  }

  const mergedSections = [
    ...navigationSections,
    ...customSections.map((section, index) => ({
      title: section.title,
      description: section.description,
      color: "from-gray-600 to-gray-700",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      icon: renderIcon(section.icon, "h-6 w-6"),
      items: [
        {
          icon: renderIcon(section.icon, "h-5 w-5"),
          label: section.title,
          href: `/custom-sections/${section.id}`,
          description: section.description || "Custom section"
        }
      ]
    }))
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="px-6 pt-12 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Business Smart Suite</h1>
              <p className="text-gray-600 mt-1">A clean, modern portal for managing your business.</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/analytics">
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg shadow-sm text-sm transition-colors">
                  Analytics
                </button>
              </Link>
              <CustomSectionDialog onSuccess={() => {
                fetch("/api/custom-sections").then(res => res.json()).then(data => setCustomSections(data))
              }} />
            </div>
          </div>

          {/* Sections grid - simplified card style for clarity and accessibility */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {mergedSections.map((section, sectionIndex) => {
                const isCustomSection = sectionIndex >= navigationSections.length
                
                return (
                  <div key={sectionIndex} className="group">
                    <div
                      className={`relative bg-white rounded-2xl border shadow-sm hover:shadow-md transition-transform duration-150 focus-within:ring-2 focus-within:ring-indigo-100`}
                      role="region"
                      aria-label={`${section.title} section`}
                    >
                      <div className="p-6 border-b">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-indigo-50 text-indigo-600">
                            {section.icon}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                            <p className="text-sm text-gray-600">{section.description}</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                          {section.items.map((item, itemIndex) => (
                            <Link
                              key={itemIndex}
                              href={item.href}
                              className="group/item block focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:ring-offset-2"
                              aria-label={`Navigate to ${item.label}`}
                            >
                              <div className="p-3 rounded-lg border bg-white hover:bg-gray-50 h-full flex flex-col items-center justify-center text-center">
                                <div className="w-11 h-11 flex items-center justify-center rounded-md bg-indigo-50 text-indigo-600 mb-2">
                                  {item.icon}
                                </div>
                                <div className="text-sm font-medium text-gray-900">{item.label}</div>
                                <div className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

          {/* System status */}
          <div className="mt-8">
            <div className="inline-flex items-center gap-3 bg-white shadow-sm border rounded-lg px-4 py-2">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-gray-800 font-medium">System status: Optimal</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

