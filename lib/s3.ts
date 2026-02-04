
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function uploadToS3(
  buffer: Buffer,
  key: string,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME!,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return key;
}


export async function getFileStreamFromS3(key: string) {
  // Clean up key to be relative or absolute path
  // If it starts with /uploads/, it's likely relative to public
  const cleanKey = key.startsWith('/') ? key.substring(1) : key;

  // Check if it looks like a local path (starts with /uploads/)
  if (key.startsWith('/uploads/') || key.startsWith('uploads/') || key.includes('/uploads/')) {
     const fs = await import('fs');
     const path = await import('path');
     
     const localPath = path.join(process.cwd(), 'public', cleanKey);
     
     if (fs.existsSync(localPath)) {
         return fs.createReadStream(localPath);
     }
     // If not found locally, try S3
  }

  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME!,
    Key: cleanKey,
  });

  try {
    const response = await s3Client.send(command);
    return response.Body;
  } catch (e) {
      console.error("Error fetching from S3:", e);
      return null;
  }
}


export async function getSignedDownloadUrl(key: string, expiresIn = 3600) {
    const command = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME!,
        Key: key,
    });
    return getSignedUrl(s3Client, command, { expiresIn });
}

export async function deleteFromS3(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME!,
    Key: key,
  });

  try {
    await s3Client.send(command);
    return true;
  } catch (e) {
    console.error("Error deleting from S3:", e);
    return false;
  }
}
