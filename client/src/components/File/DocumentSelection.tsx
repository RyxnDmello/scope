"use client";

import { useRef, useState, type RefCallback } from "react";
import { File as FileGlyph, FileUp, X, CircleAlert } from "lucide-react";
import { documentSelectionSchema } from "@validators/file.validator";
import { formatFileSize } from "@utils/file";
import FileIcon from "./FileIcon";

interface DocumentSelectionProps {
  id: string;
  label: string;
  selected?: File;
  error?: string;
  disabled?: boolean;
  selectionRef: RefCallback<HTMLButtonElement>;
  onSelect: (file: File | undefined, error?: string) => void;
}

/** Picker and drop share one selection callback and the existing form validator. */
export default function DocumentSelection({
  id,
  label,
  selected,
  error,
  disabled,
  selectionRef,
  onSelect,
}: DocumentSelectionProps) {
  const input = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const select = (files: File[]) => {
    const parsed = documentSelectionSchema.safeParse(files);
    onSelect(
      parsed.success ? files[0] : undefined,
      parsed.success ? undefined : parsed.error.issues[0].message,
    );
  };
  const selectedType =
    selected && /\.(pdf|txt)$/i.exec(selected.name)?.[1].toUpperCase();

  return (
    <div className="document-selection" data-invalid={!!error || undefined}>
      <label htmlFor={id}>{label}</label>
      <input
        ref={input}
        id={id}
        className="sr-only"
        tabIndex={-1}
        type="file"
        accept=".pdf,.txt,application/pdf,text/plain"
        disabled={disabled}
        aria-required="true"
        aria-invalid={!!error}
        aria-describedby={id + "-help " + id + "-error"}
        onChange={(event) => {
          // Canceling the native picker leaves the current selection intact.
          if (event.target.files?.length)
            select(Array.from(event.target.files));
          event.target.value = "";
        }}
      />
      <div
        className="file-dropzone"
        data-dragging={dragging || undefined}
        data-selected={!!selected || undefined}
        data-disabled={disabled || undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled && ++dragDepth.current === 1) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (--dragDepth.current <= 0) {
            dragDepth.current = 0;
            setDragging(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          if (!disabled && event.dataTransfer.files.length)
            select(Array.from(event.dataTransfer.files));
        }}
      >
        <span className="file-drop-icon">
          <FileUp aria-hidden="true" />
        </span>
        <p className="file-drop-instruction">
          Drag and drop a PDF or UTF-8 TXT file here
        </p>
        <div className="file-choose-row">
          <span>or</span>
          <button
            type="button"
            className="dialog-choose"
            disabled={disabled}
            ref={(node) => {
              choose.current = node;
              selectionRef(node);
            }}
            aria-invalid={!!error}
            aria-describedby={id + "-help " + id + "-error"}
            onClick={() => input.current?.click()}
          >
            Choose file
          </button>
        </div>
        {selected && (
          <div className="selected-document">
            {selectedType ? (
              <FileIcon
                mimeType={
                  selectedType === "PDF" ? "application/pdf" : "text/plain"
                }
                solid
              />
            ) : (
              <span className="selected-unknown-icon">
                <FileGlyph aria-hidden="true" />
              </span>
            )}
            <div>
              <p title={selected.name}>{selected.name}</p>
              <span>
                {selectedType || selected.type || "Unknown format"} ·{" "}
                {formatFileSize(selected.size)
                  .replace(" KB", " KiB")
                  .replace(" MB", " MiB")}
              </span>
            </div>
            <button
              type="button"
              className="dialog-remove-file"
              disabled={disabled}
              aria-label="Remove selected file"
              onClick={() => {
                onSelect(undefined);
                choose.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <p id={id + "-help"} className="dialog-helper">
        One PDF or UTF-8 TXT, up to 20 MiB. PDF: up to 300 pages. Documents are
        processed externally; originals are not retained.
      </p>
      <p id={id + "-error"} className="dialog-field-error">
        {error && (
          <>
            <CircleAlert aria-hidden="true" />
            {error}
          </>
        )}
      </p>
    </div>
  );
}
