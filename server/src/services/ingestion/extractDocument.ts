import {
  loadDocumentLibraries,
  countDocumentTokens,
} from "@config/document.config";

import env from "@constants/environment";

import type { FileMimeType } from "@models/file.model";

import type { DocumentChunk } from "@type/file";

import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

const MAX_EXTRACTED_TEXT_BYTES = 20 * 1024 * 1024;

const failure = () =>
  new ApiError(
    "Document could not be extracted within supported limits",
    "DOCUMENT_EXTRACTION_FAILED",
  );

/**
 * Extracts in-memory PDF pages or strict UTF-8 TXT and delegates token splitting.
 *
 * PDF text retains library wording, including known numerical extraction defects.
 * Tables are plain text; no inferred structure or header repair is introduced.
 *
 * @param bytes - Bounded request-owned PDF or UTF-8 TXT bytes.
 * @param mimeType - Validated supported type.
 * @param operation - Server-owned deadline; outstanding work and cleanup are awaited.
 * @returns Ordered, token-bounded evidence with physical pages, or null for TXT.
 * @throws An ApiError on unsupported input, encryption, invalid provenance or bounds.
 */
const extractDocument = async (
  bytes: Buffer,
  mimeType: FileMimeType,
  operation: Operation,
): Promise<DocumentChunk[]> => {
  operation.check();

  try {
    if (
      !bytes.length ||
      bytes.length > env.INGESTION.MAX_FILE_SIZE_MB * 1024 * 1024
    ) {
      throw failure();
    }

    const { PDFParse, RecursiveCharacterTextSplitter } =
      await loadDocumentLibraries();

    operation.check();

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: env.INGESTION.CHUNK_SIZE,
      chunkOverlap: env.INGESTION.CHUNK_OVERLAP,
      lengthFunction: countDocumentTokens,
    });
    const chunks: DocumentChunk[] = [];
    let extractedBytes = 0;

    /**
     * Appends library-produced chunks without crossing the supplied page.
     *
     * @param text - One complete library page or decoded TXT document.
     * @param page - Physical PDF page position, or null for TXT.
     * @throws An ApiError on deadline, extracted-text, token or chunk overflow.
     */
    const append = async (text: string, page: number | null) => {
      operation.check();
      extractedBytes += Buffer.byteLength(text);

      if (extractedBytes > MAX_EXTRACTED_TEXT_BYTES) {
        throw failure();
      }

      if (!text.trim()) {
        return;
      }

      const parts = await splitter.splitText(text);

      operation.check();

      for (const text of parts) {
        operation.check();
        const tokens = countDocumentTokens(text);

        if (
          !text.trim() ||
          tokens < 1 ||
          tokens > env.INGESTION.CHUNK_SIZE ||
          chunks.length >= env.INGESTION.MAX_DOCUMENT_CHUNKS
        ) {
          throw failure();
        }

        chunks.push({
          chunkIndex: chunks.length,
          text,
          contentType: "text",
          pageStart: page,
          pageEnd: page,
        });
      }
    };

    if (mimeType === "text/plain") {
      await append(
        new TextDecoder("utf-8", { fatal: true }).decode(bytes),
        null,
      );
    } else if (mimeType === "application/pdf") {
      const parser = new PDFParse({
        data: new Uint8Array(bytes),
        verbosity: 0,
        isEvalSupported: false,
        useWorkerFetch: false,
      });

      try {
        const info = await parser.getInfo();

        operation.check();

        const metadata: unknown = info.info;

        if (
          !Number.isSafeInteger(info.total) ||
          info.total < 1 ||
          info.total > env.INGESTION.MAX_PDF_PAGES ||
          !metadata ||
          typeof metadata !== "object" ||
          !("EncryptFilterName" in metadata) ||
          metadata.EncryptFilterName !== null
        ) {
          throw failure();
        }

        for (let page = 1; page <= info.total; page++) {
          operation.check();

          const result = await parser.getText({
            partial: [page],
            pageJoiner: "",
          });

          operation.check();

          const source = result.pages[0];

          if (
            result.total !== info.total ||
            result.pages.length !== 1 ||
            !source ||
            source.num !== page
          ) {
            throw failure();
          }

          await append(source.text, page);
        }
      } finally {
        await parser.destroy();
      }
    } else {
      throw failure();
    }

    operation.check();

    if (!chunks.length) {
      throw failure();
    }

    return chunks;
  } catch (error) {
    operation.check();

    if (error instanceof ApiError) {
      throw error;
    }

    throw failure();
  }
};

export default extractDocument;
