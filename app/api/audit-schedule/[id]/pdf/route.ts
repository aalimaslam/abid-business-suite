import { type NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/db"
import { withAuth } from "@/lib/auth"
import { formatDate } from "@/lib/utils"

export const GET = withAuth(async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  try {
    const { id } = await params
    const audit = await prisma.audit.findUnique({
      where: { id },
      include: {
        auditor: { select: { name: true } },
        auditDocuments: true,
      },
    })

    if (!audit) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 })
    }

    const generateAuditHTML = (item: typeof audit) => `
      <!DOCTYPE html>
      <html>
      <head>
          <title>Audit - ${item.title}</title>
          <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; font-size: 12px; line-height: 1.5; }
              .container { max-width: 800px; margin: 0 auto; border: 1px solid #eee; padding: 20px; }
              .header { text-align: center; margin-bottom: 20px; }
              .header h1 { margin: 0; font-size: 24px; }
              .header h2 { margin: 5px 0 15px 0; font-size: 18px; color: #555; }
              .section-title { font-size: 16px; font-weight: bold; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
              .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 20px; }
              .info-item strong { display: block; margin-bottom: 2px; color: #555; }
              .footer { text-align: center; margin-top: 30px; font-size: 10px; color: #888; }
              @media print {
                  body { margin: 0; }
                  .no-print { display: none; }
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>AUDIT REPORT</h1>
                  <h2>${item.title}</h2>
              </div>

              <div class="info-grid">
                  <div class="info-item"><strong>Audit Number:</strong> ${item.number?.toString().padStart(3, '0')}</div>
                  <div class="info-item"><strong>Status:</strong> ${item.status.replace('_', ' ').toUpperCase()}</div>
                  <div class="info-item"><strong>Auditor:</strong> ${item.auditor?.name || item.externalAuditor || 'N/A'}</div>
                  <div class="info-item"><strong>Planned Start Date:</strong> ${formatDate(item.plannedStartDate)}</div>
                  <div class="info-item"><strong>Actual Start Date:</strong> ${item.actualStartDate ? formatDate(item.actualStartDate) : 'Not Started'}</div>
                  <div class="info-item"><strong>Date Completed:</strong> ${item.dateCompleted ? formatDate(item.dateCompleted) : 'Not Completed'}</div>
                  <div class="info-item"><strong>Follow Up Date:</strong> ${item.followUpDate ? formatDate(item.followUpDate) : 'N/A'}</div>
              </div>

              <div class="footer">
                  <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
              </div>
          </div>
          <script>
            window.onload = function() {
                window.print();
            }
          </script>
      </body>
      </html>
    `
    const htmlContent = generateAuditHTML(audit)

    return new NextResponse(htmlContent, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `inline; filename="audit-${audit.number}.html"`,
      },
    })
  } catch (error) {
    console.error("Error generating Audit PDF:", error)
    return NextResponse.json({ error: "Failed to generate Audit PDF" }, { status: 500 })
  }
}, "read")
