import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getUser } from "@/lib/auth";
import OpenAI from "openai";
import * as pdf from "pdf-parse";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function fetchAndParsePdf(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    return "";
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { entityType: string; entityId: string } }
) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { entityType, entityId } = params;
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    let context = "";
    let entity: any;

    switch (entityType) {
      case "document":
        entity = await prisma.document.findUnique({
          where: { id: entityId },
          include: {
            uploadedBy: true,
            versions: true,
          },
        });

        if (entity) {
          context += `Document Title: ${entity.title}\n`;
          context += `Uploaded by: ${entity.uploadedBy.name}\n`;
          context += `Uploaded at: ${entity.uploadedAt}\n`;

          if (entity.fileType === "application/pdf") {
            const pdfText = await fetchAndParsePdf(entity.fileUrl);
            context += `\n--- PDF Content ---\n${pdfText}\n--- End PDF Content ---\n`;
          }

          if (entity.versions.length > 0) {
            context += "\n--- Version History ---\n";
            for (const version of entity.versions) {
              context += `Version: ${version.version}, Notes: ${version.notes || "N/A"}\n`;
            }
            context += "--- End Version History ---\n";
          }
        }
        break;

      case "policy":
        entity = await prisma.policy.findUnique({
          where: { id: entityId },
          include: {
            versions: { include: { document: true } },
            documents: { include: { versions: true } },
          },
        });

        if (entity) {
          context += `Policy Title: ${entity.title}\n`;
          context += `Content: ${entity.content || "N/A"}\n`;

          if (entity.versions.length > 0) {
            context += "\n--- Policy Versions ---\n";
            for (const version of entity.versions) {
              context += `Version: ${version.version}, Notes: ${version.notes || "N/A"}\n`;
              if (version.document) {
                context += `  - Associated Document: ${version.document.title}\n`;
              }
            }
            context += "--- End Policy Versions ---\n";
          }

          if (entity.documents.length > 0) {
            context += "\n--- Associated Documents ---\n";
            for (const doc of entity.documents) {
              context += `Document: ${doc.title}\n`;
              if (doc.fileType === "application/pdf") {
                const pdfText = await fetchAndParsePdf(doc.fileUrl);
                context += `  --- PDF Content ---\n${pdfText}\n  --- End PDF Content ---\n`;
              }
              if (doc.versions.length > 0) {
                context += "  --- Document Versions ---\n";
                for (const version of doc.versions) {
                  context += `  Version: ${version.version}, Notes: ${version.notes || "N/A"}\n`;
                }
                context += "  --- End Document Versions ---\n";
              }
            }
            context += "--- End Associated Documents ---\n";
          }
        }
        break;

      default:
        return NextResponse.json({ error: "Unsupported entity type" }, { status: 400 });
    }

    if (!entity) {
      return NextResponse.json({ error: "Entity not found" }, { status: 404 });
    }

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL_NAME || "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant. Use the following context to answer the user's question. If you don't know the answer, say that you don't know.\n\nContext:\n${context}`,
        },
        {
          role: "user",
          content: query,
        },
      ],
    });

    return NextResponse.json({ answer: completion.choices[0].message.content });

  } catch (error) {
    console.error("Error in RAG API:", error);
    return NextResponse.json(
      { error: "Failed to process RAG request" },
      { status: 500 }
    );
  }
}
