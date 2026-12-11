import { basename } from "node:path";

import type {} from "multer";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

import { uploadMetadataSchema } from "@validators/file/fields";

import type { DocumentUpload } from "@type/file";

/**
 * Validates in-memory bytes and metadata before creating canonical state.
 *
 * @param file - The bounded Multer memory upload.
 * @param metadata - Untrusted multipart metadata fields.
 * @returns Validated bytes, supported media type and sanitized metadata.
 * @throws An ApiError on malformed metadata, encoding, type or size.
 */
const validateUpload = (
  file: Express.Multer.File | undefined,
  metadata: unknown,
): DocumentUpload => {
  const parsed = uploadMetadataSchema.safeParse(metadata);

  if (!parsed.success || !file || !file.buffer?.length) {
    throw new ApiError("Invalid upload", "VALIDATION_ERROR");
  }

  if (
    file.size !== file.buffer.length ||
    file.size > env.INGESTION.MAX_FILE_SIZE_MB * 1024 * 1024
  ) {
    throw new ApiError("File exceeds the upload limit", "FILE_TOO_LARGE");
  }

  const original = basename(file.originalname.replaceAll("\\", "/")).replace(
    /[\u0000-\u001f\u007f]/g,
    "",
  );

  const extension = original.split(".").at(-1)?.toLowerCase();

  if (!(
    (extension === "pdf" && file.mimetype === "application/pdf") ||
    (extension === "txt" && file.mimetype === "text/plain")
  )) {
    throw new ApiError(
      "Only PDF and UTF-8 TXT are supported",
      "UNSUPPORTED_FILE_TYPE",
    );
  }

  if (file.mimetype === "application/pdf") {
    if (
      !file.buffer
        .subarray(0, 8)
        .toString("ascii")
        .match(/^%PDF-1\.[0-9]|^%PDF-2\.0/)
    ) {
      throw new ApiError("Invalid PDF document", "DOCUMENT_EXTRACTION_FAILED");
    }
  } else {
    try {
      const content = new TextDecoder("utf-8", { fatal: true }).decode(
        file.buffer,
      );

      if (
        !content.trim() ||
        /[\u0000-\u0008\u000b\u000e-\u001f\u007f]/u.test(content)
      ) {
        throw new Error();
      }
    } catch {
      throw new ApiError(
        "Invalid UTF-8 document",
        "DOCUMENT_EXTRACTION_FAILED",
      );
    }
  }

  const name = uploadMetadataSchema.safeParse({
    ...parsed.data,
    name: parsed.data.name ?? original,
  });

  if (!name.success || !name.data.name) {
    throw new ApiError("Invalid file metadata", "VALIDATION_ERROR");
  }

  return {
    bytes: file.buffer,
    mimeType: file.mimetype as DocumentUpload["mimeType"],
    name: name.data.name,
    description: name.data.description ?? "",
  };
};

export default validateUpload;
