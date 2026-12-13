"use client";

import { Send, Square } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import useAsk, { type ProjectAskTarget } from "@hooks/rag/useAsk";

import type { FileDto } from "@validators/file.validator";

import DocumentCards from "./DocumentCards";
import AnswerMarkdown from "./AnswerMarkdown";

interface AskPanelProps {
  file?: FileDto;
  project?: ProjectAskTarget;
}

const EXCHANGE_LABELS = {
  answered: "Answered",
  failed: "Incomplete answer",
  canceled: "Canceled — incomplete",
  abstained: "Insufficient evidence",
  streaming: "Answering — provisional",
};

export default function AskPanel({ file, project }: AskPanelProps) {
  const {
    register,
    submitAsk,
    errors,
    exchanges,
    isPending,
    stop,
    ask,
    unavailable,
  } = useAsk(project ?? file);

  const files = project?.files ?? (file ? [file] : []);

  const end = useRef<HTMLDivElement>(null);

  const follow = useRef(true);

  useEffect(() => {
    if (follow.current) {
      end.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [exchanges]);

  const panelId = useId();

  if (unavailable) {
    return (
      <section className="mt-8 rounded-lg border border-border p-6">
        <DocumentCards files={files} />

        <h2 className="text-lg font-medium">Ask is unavailable</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Only ready documents can answer questions. Replacement or uncertain
          outcomes require fresh metadata before Ask. Refresh metadata to check
          processing, or delete a failed document. Pending cleanup can be
          retried with Delete.
        </p>
      </section>
    );
  }

  return (
    <section
      className="ask-panel mt-8 border-t border-border pt-6"
      aria-labelledby="ask-title"
    >
      <DocumentCards files={files} />

      <p className="my-3 text-xs text-muted-foreground">
        {files.filter((item) => item.status === "ready").length} ready ·{" "}
        {files.filter((item) => item.status !== "ready").length} unavailable.
        Public readiness does not guarantee retrieval eligibility.
      </p>

      <h2 id="ask-title" className="text-xl font-semibold">
        {project ? "Ask this project" : "Ask this document"}
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Each question is independent. Answers and sources stay only for this
        page visit. Check source excerpts before relying on an answer.
      </p>

      <div
        className="ask-exchanges my-6 space-y-8"
        aria-label="Question exchanges"
        onScroll={(event) => {
          const element = event.currentTarget;

          follow.current =
            element.scrollHeight - element.scrollTop - element.clientHeight <
            80;
        }}
      >
        {exchanges.map((exchange) => {
          const sourcePrefix = panelId + "-" + exchange.id;

          const isComplete =
            exchange.status === "answered" || exchange.status === "abstained";

          return (
            <article
              key={exchange.id}
              className="mx-auto max-w-3xl space-y-4 p-2 sm:p-4"
              aria-label={"Question: " + exchange.question}
            >
              <h3 className="ml-auto w-fit max-w-full whitespace-pre-wrap wrap-break-word rounded-2xl bg-muted px-5 py-3 font-medium">
                {exchange.question}
              </h3>

              <p role="status" className="text-xs text-muted-foreground">
                {EXCHANGE_LABELS[exchange.status]}
              </p>

              {isComplete ? (
                <AnswerMarkdown
                  text={exchange.text}
                  citations={exchange.citations}
                  sourcePrefix={sourcePrefix}
                />
              ) : (
                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7">
                  {exchange.text || "Waiting for an answer…"}
                </p>
              )}

              {exchange.error && (
                <p role="alert" className="field-error">
                  {exchange.error.message} Partial output is incomplete and has
                  no trusted sources.
                </p>
              )}

              {(exchange.status === "failed" ||
                exchange.status === "canceled") && (
                <button
                  className="button-secondary"
                  disabled={isPending}
                  onClick={() => {
                    void ask(exchange.question);
                  }}
                >
                  Retry question
                </button>
              )}

              {isComplete && exchange.citations.length > 0 && (
                <div className="space-y-2" aria-label="Sources">
                  <h4 className="text-sm font-medium">Sources</h4>

                  {exchange.citations.map((citation) => (
                    <details
                      key={citation.sourceId}
                      id={sourcePrefix + "-" + citation.sourceId}
                      className="rounded-md border border-border bg-muted/40 p-3"
                    >
                      <summary className="cursor-pointer wrap-break-word text-sm font-medium">
                        [{citation.sourceId}] {citation.fileName}
                        {citation.pageStart === null && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · TXT source
                          </span>
                        )}
                        {citation.pageStart !== null && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · Physical PDF{" "}
                            {citation.pageStart === citation.pageEnd
                              ? "page " + citation.pageStart
                              : "pages " +
                                citation.pageStart +
                                "–" +
                                citation.pageEnd}
                          </span>
                        )}
                      </summary>

                      <blockquote className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-muted-foreground">
                        {citation.excerpt}
                      </blockquote>
                    </details>
                  ))}
                </div>
              )}
            </article>
          );
        })}

        <div ref={end} />
      </div>

      <form
        onSubmit={submitAsk}
        className="ask-composer mx-auto w-full max-w-3xl rounded-2xl border border-border bg-muted p-4 sm:p-5"
        noValidate
      >
        <label htmlFor="question">Your question</label>

        <textarea
          id="question"
          rows={3}
          placeholder="What would you like to know?"
          {...register("question")}
          disabled={isPending}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          aria-invalid={!!errors.question}
          aria-describedby="question-help question-error"
        />

        <p id="question-help" className="mt-2 text-xs text-muted-foreground">
          Up to 2000 characters. Ctrl/⌘ + Enter to send. Each question is
          independent. Refresh metadata and manually retry after a source
          mismatch.
        </p>

        <p
          id="question-error"
          role={errors.question ? "alert" : undefined}
          className="field-error"
        >
          {errors.question?.message}
        </p>

        <div className="mt-4 flex justify-end gap-2">
          {isPending && (
            <button type="button" className="button-secondary" onClick={stop}>
              <Square aria-hidden="true" className="size-4" />
              Stop
            </button>
          )}

          <button className="button" disabled={isPending}>
            <Send aria-hidden="true" className="size-4" />

            {project ? "Ask project" : "Ask document"}
          </button>
        </div>
      </form>
    </section>
  );
}
