
import fs from "fs"
import path from "path"
import { uploadToS3 } from "@/lib/s3"

// Define the upload directory - this should be in a public folder for file access
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")

// Ensure the upload directory exists (used for local fallback)
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

export interface SavedFile {
  filename: string
  originalName: string
  path: string
  size: number
  mimeType: string
}

/**
 * Save a file to S3 if configured, otherwise to the local filesystem
 */
export async function saveFile(file: File): Promise<SavedFile> {
  // Generate a unique filename to prevent collisions
  const uniqueFilename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`

  // Convert the file to a buffer
  const buffer = Buffer.from(await file.arrayBuffer())

  // If S3 is configured, upload to S3 and return a path that matches local format
  if (process.env.AWS_S3_BUCKET_NAME) {
    const key = `uploads/${uniqueFilename}`
    await uploadToS3(buffer, key, file.type || "application/octet-stream")

    return {
      filename: uniqueFilename,
      originalName: file.name,
      path: `/uploads/${uniqueFilename}`, // keep same shape as local path
      size: file.size,
      mimeType: file.type,
    }
  }

  // Local fallback: write the file to disk
  const filePath = path.join(UPLOAD_DIR, uniqueFilename)
  fs.writeFileSync(filePath, buffer)

  return {
    filename: uniqueFilename,
    originalName: file.name,
    path: `/uploads/${uniqueFilename}`,
    size: file.size,
    mimeType: file.type,
  }
}

/**
 * Get the full server path for a file
 */
export function getFilePath(filename: string): string {
  return path.join(UPLOAD_DIR, path.basename(filename))
}

