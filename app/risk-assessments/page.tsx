import { Suspense } from "react"
import { Loader } from '@/components/ui/loader'
import prisma from "@/lib/db"
import { hasPermission } from "@/lib/auth"
import RiskAssessmentClient from "@/components/risk-assessments-client"

export default function RiskAssessmentsPageWrapper(props: any) {
  return (
    <Suspense fallback={<Loader overlay message="Loading risk assessments..." />}>
      <RiskAssessmentsPage {...props} />
    </Suspense>
  )
}

async function RiskAssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ showArchived?: string; sort?: string }>
}) {
  const canEdit = await hasPermission("write", "risk-assessments");
  const canDelete = await hasPermission("delete", "risk-assessments");
  
  // Await searchParams before using its properties
  const resolvedSearchParams = await searchParams || {};
  const showArchived = resolvedSearchParams.showArchived === "true";
  const sortParam = resolvedSearchParams.sort;
  
  // Fetch active or archived risk assessment categories based on showArchived flag
  const categories = await prisma.riskAssessmentCategory.findMany({
    where: {
      archived: showArchived,
    },
    include: {
      riskAssessments: {
        where: {
          archived: showArchived,
        },
        orderBy: {
          order: "asc",
        },
      },
    },
    orderBy: sortParam === "name" 
      ? { title: "asc" } 
      : sortParam === "date" 
      ? { updatedAt: "desc" } 
      : { order: "asc" },
  });
  
  // If showing archived, also get archived risk assessments from active categories
  let archivedInActiveCategories = [];
  if (showArchived) {
    const activeCategories = await prisma.riskAssessmentCategory.findMany({
      where: {
        archived: false,
      },
      include: {
        riskAssessments: {
          where: {
            archived: true,
          },
          orderBy: {
            order: "asc",
          },
        },
      },
      orderBy: {
        order: "asc",
      },
    });
    
    // Filter out categories with no archived risk assessments
    archivedInActiveCategories = activeCategories.filter(
      (category) => category.riskAssessments.length > 0
    );
    
    // Combine all categories with archived risk assessments
    categories.push(...archivedInActiveCategories);
  }

  return (
    <RiskAssessmentClient 
      categories={categories}
      canEdit={canEdit}
      canDelete={canDelete}
      showArchived={showArchived}
      currentSort={sortParam}
    />
  );
}
