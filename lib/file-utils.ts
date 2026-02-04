import fs from "fs"
import path from "path"
import { getFileStreamFromS3 } from "@/lib/s3"
import { Readable } from "stream"

export async function getFileStream(filePath: string): Promise<Readable | null> {
  const s3Configured = !!process.env.AWS_S3_BUCKET_NAME
  const localFilePath = path.join(process.cwd(), "public", filePath)

  if (s3Configured) {
    try {
      const s3Stream = await getFileStreamFromS3(filePath)
      if (s3Stream) {
        return s3Stream as Readable
      }
    } catch (e) {
      console.error("Error streaming from S3, falling back to local file:", e)
    }
  }

  if (fs.existsSync(localFilePath)) {
    return fs.createReadStream(localFilePath)
  }

  return null
}
