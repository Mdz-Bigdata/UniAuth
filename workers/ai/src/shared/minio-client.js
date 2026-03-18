// workers/ai/src/shared/minio-client.js
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const endpoint = process.env.MINIO_ENDPOINT || 'localhost';
const port = process.env.MINIO_PORT || '9000';
const bucket = process.env.MINIO_BUCKET || 'media';
const accessKey = process.env.MINIO_ROOT_USER || 'minioadmin';
const secretKey = process.env.MINIO_ROOT_PASSWORD || 'minioadmin';

const client = new S3Client({
  endpoint: `http://${endpoint}:${port}`,
  region: 'us-east-1',
  credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
  forcePathStyle: true,
});

/**
 * Upload a file stored at `filePath` to MinIO.
 * Returns the public URL (as configured in MinIO). Uses simple PUT.
 */
async function uploadFile(key, filePath, contentType = 'application/octet-stream') {
  const fs = require('fs');
  const stream = fs.createReadStream(filePath);
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: stream,
    ContentType: contentType,
  });
  await client.send(command);
  return `${client.config.endpoint.href}${bucket}/${key}`;
}

/**
 * Retrieve an object as a readable stream (not used now, but handy).
 */
async function getObjectStream(key) {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  const response = await client.send(command);
  return response.Body; // readable stream
}

module.exports = { uploadFile, getObjectStream };
