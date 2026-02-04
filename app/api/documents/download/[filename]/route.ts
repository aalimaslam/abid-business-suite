import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { getFilePath } from "@/lib/file-storage"
import { getFileStreamFromS3, getSignedDownloadUrl } from "@/lib/s3"

export async function GET(request: NextRequest, { params }: { params: Promise<{ filename: string }> }) {
  try {
    // Await params before accessing properties
    const { filename } = await params;
    
    const localFilePath = getFilePath(filename);

    // If S3 configured, try to stream or return a signed URL
    if (process.env.AWS_S3_BUCKET_NAME) {
      try {
        const s3Stream = await getFileStreamFromS3(`uploads/${filename}`)
        if (s3Stream) {
          return new NextResponse(s3Stream as any)
        }
      } catch (e) {
        console.error("Error streaming from S3:", e)
      }

      try {
        const signedUrl = await getSignedDownloadUrl(`uploads/${filename}`, 60)
        return NextResponse.redirect(signedUrl)
      } catch (e) {
        console.error("Error getting signed URL from S3:", e)
      }
    }

    // Local fallback: Check if file exists
    if (!fs.existsSync(localFilePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    // Read the file
    const fileBuffer = fs.readFileSync(localFilePath)

    // Determine content type based on file extension
    const ext = path.extname(filename).toLowerCase()
    let contentType = "application/octet-stream" // Default

    // Map common extensions to content types
    const contentTypeMap: Record<string, string> = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".ppt": "application/vnd.ms-powerpoint",
      ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".txt": "text/plain",
    }

    if (ext in contentTypeMap) {
      contentType = contentTypeMap[ext]
    }

    // Return the file
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error downloading document:", error)
    return NextResponse.json({ error: "Failed to download document" }, { status: 500 })
  }
}

