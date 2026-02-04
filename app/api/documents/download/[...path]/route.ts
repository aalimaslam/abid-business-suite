import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { getFileStreamFromS3, getSignedDownloadUrl } from "@/lib/s3"

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    // Await params before using it
    const resolvedParams = await params;
    
    // Ensure resolved params.path is defined and is an array
    if (!resolvedParams.path || !Array.isArray(resolvedParams.path)) {
      return NextResponse.json({ error: "Invalid path parameter" }, { status: 400 })
    }
    
    // Join all path segments to get the full path
    const fullPath = resolvedParams.path.join("/")
    
    // Remove leading slash if present and extract the filename
    const cleanPath = fullPath.startsWith("/") ? fullPath.slice(1) : fullPath
    
    // If the path starts with "uploads/", remove it since we'll add it back
    const filename = cleanPath.startsWith("uploads/") ? cleanPath.slice(8) : cleanPath

    // If S3 configured, try streaming or returning a signed URL
    const s3Configured = !!process.env.AWS_S3_BUCKET_NAME
    const localFilePath = path.join(process.cwd(), "public", "uploads", filename)

    if (s3Configured) {
      try {
        // Try to get a stream from S3 first
        const s3Stream = await getFileStreamFromS3(`uploads/${filename}`)
        if (s3Stream) {
          return new NextResponse(s3Stream as any)
        }
      } catch (e) {
        console.error("Error streaming from S3, falling back to signed URL or local file:", e)
      }

      try {
        const signedUrl = await getSignedDownloadUrl(`uploads/${filename}`, 60)
        // Redirect the client to the signed S3 URL
        return NextResponse.redirect(signedUrl)
      } catch (e) {
        console.error("Error getting signed URL from S3:", e)
        // Fall through to local filesystem
      }
    }

    // Local fallback: Get the file path on the server
    console.log(`API: Attempting to serve file: ${localFilePath}`)

    // Check if file exists
    if (!fs.existsSync(localFilePath)) {
      console.error(`File not found: ${localFilePath}`)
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

    console.log(`API: Successfully serving file: ${filename} with content-type: ${contentType}`)

    // Return the file
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${path.basename(filename)}"`,
      },
    })
  } catch (error) {
    console.error("Error downloading document:", error)
    return NextResponse.json({ error: "Failed to download document" }, { status: 500 })
  }
}