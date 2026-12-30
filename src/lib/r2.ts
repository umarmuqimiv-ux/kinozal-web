import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { publicMediaUrl as buildPublicMediaUrl } from "@/lib/media-url";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} muhit o'zgaruvchisi kerak`);
  return value;
}

export function r2Config() {
  const endpoint = process.env.R2_ENDPOINT?.trim();
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || "";
  if (!endpoint && !accountId) {
    throw new Error("R2_ENDPOINT yoki R2_ACCOUNT_ID muhit o'zgaruvchisi kerak");
  }
  return {
    accountId,
    endpoint: endpoint || `https://${accountId}.r2.cloudflarestorage.com`,
    region: process.env.R2_REGION?.trim() || "auto",
    accessKeyId: required("R2_ACCESS_KEY_ID"),
    secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
    bucket: required("R2_BUCKET"),
    publicUrl: required("R2_PUBLIC_URL").replace(/\/$/, ""),
  };
}

export function r2Client() {
  const config = r2Config();
  return new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: Boolean(process.env.R2_ENDPOINT?.trim()),
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
}

export function publicMediaUrl(key: string) {
  return buildPublicMediaUrl(r2Config().publicUrl, key);
}

export async function presignRead(key: string, expiresIn = 900) {
  const config = r2Config();
  return getSignedUrl(
    r2Client(),
    new GetObjectCommand({
      Bucket: config.bucket,
      Key: key,
    }),
    { expiresIn },
  );
}

export async function initiateMultipart(key: string, contentType: string) {
  const config = r2Config();
  const response = await r2Client().send(
    new CreateMultipartUploadCommand({
      Bucket: config.bucket,
      Key: key,
      ContentType: contentType,
    }),
  );
  if (!response.UploadId) throw new Error("R2 upload ID olinmadi");
  return response.UploadId;
}

export async function presignUploadPart(
  key: string,
  uploadId: string,
  partNumber: number,
) {
  const config = r2Config();
  return getSignedUrl(
    r2Client(),
    new UploadPartCommand({
      Bucket: config.bucket,
      Key: key,
      UploadId: uploadId,
      PartNumber: partNumber,
    }),
    { expiresIn: 900 },
  );
}

export async function uploadPartBuffer(
  key: string,
  uploadId: string,
  partNumber: number,
  body: Uint8Array,
) {
  const config = r2Config();
  const response = await r2Client().send(
    new UploadPartCommand({
      Bucket: config.bucket,
      Key: key,
      UploadId: uploadId,
      PartNumber: partNumber,
      Body: body,
    }),
  );
  if (!response.ETag) throw new Error("Storage ETag javobi olinmadi");
  return response.ETag;
}

export async function completeMultipart(
  key: string,
  uploadId: string,
  parts: Array<{ ETag: string; PartNumber: number }>,
) {
  const config = r2Config();
  await r2Client().send(
    new CompleteMultipartUploadCommand({
      Bucket: config.bucket,
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts },
    }),
  );
}

export async function abortMultipart(key: string, uploadId: string) {
  const config = r2Config();
  await r2Client().send(
    new AbortMultipartUploadCommand({
      Bucket: config.bucket,
      Key: key,
      UploadId: uploadId,
    }),
  );
}

export async function deleteR2Object(key: string) {
  const config = r2Config();
  await r2Client().send(
    new DeleteObjectCommand({ Bucket: config.bucket, Key: key }),
  );
}
