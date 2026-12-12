"use client";

import { useId } from "react";
import { Send, Square } from "lucide-react";

import useAsk from "@hooks/rag/useAsk";

import type { FileDto } from "@validators/file.validator";

import AnswerMarkdown from "./AnswerMarkdown";

interface AskPanelProps {
  file: FileDto;
}

const EXCHANGE_LABELS = {
  answered: "Answered",
  failed: "Incomplete answer",
  canceled: "Canceled — incomplete",
  abstained: "Insufficient evidence",
  streaming: "Answering — provisional",
};

export default function AskPanel({ file }: AskPanelProps) {
  const { register, submitAsk, errors, exchanges, isPending, stop, ask } =
    useAsk(file);

  const panelId = useId();

  if (file.status !== "ready") {
    return (
      <section className="mt-10 rounded-lg border border-border p-6">
        <h2 className="text-lg font-medium">Ask is unavailable</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Only ready documents can answer questions. Refresh metadata to check
          processing, or delete a failed document. Pending cleanup can be
          retried with Delete.
        </p>
      </section>
    );
  }

  return (
    <section
      className="mt-10 border-t border-border pt-8"
      aria-labelledby="ask-title"
    >
      <h2 id="ask-title" className="text-xl font-semibold">
        Ask this document
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Each question is independent. Answers and sources stay only for this
        page visit. Check source excerpts before relying on an answer.
      </p>

      <div className="my-8 space-y-8" aria-label="Question exchanges">
        {exchanges.map((exchange) => {
          const sourcePrefix = panelId + "-" + exchange.id;
          const isComplete =
            exchange.status === "answered" || exchange.status === "abstained";

          return (
            <article
              key={exchange.id}
              className="space-y-4 rounded-lg border border-border p-4 sm:p-6"
              aria-label={"Question: " + exchange.question}
            >
              <h3 className="wrap-break-word font-medium">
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
      </div>
      <form
        onSubmit={submitAsk}
        className="rounded-lg border border-border p-4 sm:p-5"
        noValidate
      >
        <label htmlFor="question">Your question</label>

        <textarea
          id="question"
          rows={3}
          placeholder="What would you like to know?"
          {...register("question")}
          disabled={isPending}
          aria-invalid={!!errors.question}
          aria-describedby="question-help question-error"
        />

        <p id="question-help" className="mt-2 text-xs text-muted-foreground">
          Up to 2000 characters. No previous questions are sent.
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
            Ask document
          </button>
        </div>
      </form>
    </section>
  );
}
