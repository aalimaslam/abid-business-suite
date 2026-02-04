import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/db"
import OpenAI from "openai"
import { formatDate } from "@/lib/utils"
import { getUser, hasPermission } from "@/lib/auth"
import { getFileStream } from "@/lib/file-utils"
import * as pdf from "pdf-parse"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: NextRequest) {
  const user = await getUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const canReadRegisters = await hasPermission("read", "registers")
  if (!canReadRegisters) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OpenAI API key not configured." }, { status: 500 })
  }

  const { message, registerId } = await req.json()

  if (!message || !registerId) {
    return NextResponse.json({ error: "Missing message or registerId" }, { status: 400 })
  }

  try {
    const register = await prisma.register.findUnique({
      where: { id: registerId },
      include: {
        category: true,
        createdBy: {
          select: {
            name: true,
          },
        },
        versions: {
          orderBy: { reviewDate: "desc" },
          include: { document: true },
        },
        reviews: {
          orderBy: { reviewDate: "desc" },
        },
        documents: {
          orderBy: { uploadedAt: "desc" },
        },
      },
    })

    if (!register) {
      return NextResponse.json({ error: "Register not found" }, { status: 404 })
    }

    // Construct the context for the RAG model
    let context = `Register Title: ${register.title}\n`
    context += `Author: ${register.createdBy.name}\n`
    context += `Version: ${register.version}\n`
    context += `Review Date: ${formatDate(register.reviewDate)}\n`
    context += `Department: ${register.department}\n`
    context += `Category: ${register.category.title}\n`
    if (register.content) {
      context += `Content: ${register.content}\n\n`
    }

    if (register.versions.length > 0) {
      context += "Version History:\n"
      register.versions.forEach(v => {
        context += `- Version ${v.version} (${formatDate(v.reviewDate)}): ${v.notes || "No notes"}\n`
      })
      context += "\n"
    }

    if (register.documents.length > 0) {
      context += "Associated Documents:\n"
      for (const doc of register.documents) {
        context += `- ${doc.fileName} (Type: ${doc.fileType})\n`
        if (doc.fileType === "application/pdf") {
          try {
            const stream = await getFileStream(doc.fileUrl)
            if (stream) {
              const chunks: Buffer[] = []
              for await (const chunk of stream) {
                chunks.push(chunk as Buffer)
              }
              const buffer = Buffer.concat(chunks)
              const data = await pdf(buffer)
              context += `PDF Content: ${data.text.substring(0, 2000)}...\n` // Truncate for now
            }
          } catch (error) {
            console.error(`Error parsing PDF ${doc.fileName}:`, error)
          }
        }
      }
      context += "\n"
    }

    if (register.reviews.length > 0) {
        context += "Reviews:\n"
        register.reviews.forEach(r => {
            context += `- Reviewed on ${formatDate(r.reviewDate)}, Outcome: ${r.outcome}, Comments: ${r.comments || "N/A"}\n`
        })
        context += "\n"
    }


    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL_NAME || "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant. Answer the user's question based on the following context about the register item.\n\nContext:\n${context}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    })

    const aiResponse = completion.choices[0].message.content

    return NextResponse.json({ response: aiResponse })
  } catch (error) {
    console.error("Error fetching AI response:", error)
    return NextResponse.json({ error: "Failed to get AI response." }, { status: 500 })
  }
}
