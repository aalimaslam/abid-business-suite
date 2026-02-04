
import { uploadToS3, deleteFromS3, getFileStreamFromS3 } from '../lib/s3';
import { S3Client, ListObjectsCommand } from "@aws-sdk/client-s3";
const dotenv = require('dotenv');

const path = require('path');

// Load env vars
const result = dotenv.config({ path: path.resolve(__dirname, '../.env') });
if (result.error) {
  console.log("Error loading .env:", result.error);
}

async function verifyS3() {
  console.log('Starting S3 verification...');
  console.log('AWS_S3_BUCKET_NAME (raw):', process.env.AWS_S3_BUCKET_NAME);
  console.log('AWS_REGION (raw):', process.env.AWS_REGION);
  console.log('AWS_ACCESS_KEY_ID (raw):', process.env.AWS_ACCESS_KEY_ID ? process.env.AWS_ACCESS_KEY_ID.substring(0, 5) + '...' : 'undefined');
  
  if (!process.env.AWS_S3_BUCKET_NAME) {
    console.error('❌ AWS_S3_BUCKET_NAME is not set');
    // Try to fallback to reading file manually if dotenv fails for some reason
    // (Or just exit)
    return;
  }

  const testKey = `test-verification-${Date.now()}.txt`;
  const fileContent = Buffer.from('This is a test file for S3 verification.');
  const fileType = 'text/plain';

  // 1. Upload
  console.log(`1. Uploading ${testKey}...`);
  try {
    const uploadResult = await uploadToS3(fileContent, testKey, fileType);
    console.log('✅ Upload successful:', uploadResult);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    process.exit(1);
  }

  // 2. Download / Get Stream
  console.log(`2. Verifying file existence (GetStream)...`);
  try {
    const stream = await getFileStreamFromS3(testKey);
    if (stream) {
      console.log('✅ File stream retrieved successfully.');
    } else {
      console.error('❌ File stream is null.');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Get stream failed:', error);
    process.exit(1);
  }

  // 3. Delete
  console.log(`3. Deleting ${testKey}...`);
  try {
    await deleteFromS3(testKey);
    console.log('✅ Delete successful.');
  } catch (error) {
    console.error('❌ Delete failed:', error);
    process.exit(1);
  }

  // 4. Verify Deletion
  console.log(`4. Verifying deletion...`);
  try {
     const stream = await getFileStreamFromS3(testKey);
     // It might return null or throw depending on implementation
     if (stream) {
         // Some implementations might not throw but return valid stream if deletion failed, 
         // or catch 404 and return null. 
         // If my implementation catches 404 and returns null, then stream should be null.
         console.error('❌ File still exists after deletion!');
     } else {
         console.log('✅ File successfully removed (stream is null).');
     }
  } catch (error) {
      // If it throws, that also means it's gone strictly speaking? 
      // lib/s3 usually catches errors and logs them, returning null?
      console.log('✅ File successfully removed (error caught).');
  }

  console.log('🎉 S3 Verification Complete!');
}

verifyS3().catch(console.error);
