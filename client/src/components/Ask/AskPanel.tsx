"use client";

import { Send, Square } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";

import useAsk, { type ProjectAskTarget } from "@hooks/rag/useAsk";
import useAuthStore from "@hooks/auth/useAuthStore";

import type { FileDto } from "@validators/file.validator";

import FileIcon from "@components/File/FileIcon";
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
  const userInitial = useAuthStore(
    (state) =>
      Array.from(state.user?.name.trim() ?? "")[0]?.toLocaleUpperCase() ?? "",
  );

  const end = useRef<HTMLDivElement>(null);

  const follow = useRef(true);

  useEffect(() => {
    const trackPageScroll = () => {
      const page = document.scrollingElement ?? document.documentElement;
      follow.current =
        page.scrollHeight - window.scrollY - window.innerHeight < 80;
    };
    window.addEventListener("scroll", trackPageScroll, { passive: true });
    return () => window.removeEventListener("scroll", trackPageScroll);
  }, []);

  useEffect(() => {
    if (follow.current && exchanges.length > 0) {
      end.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [exchanges]);

  const panelId = useId();

  if (unavailable) {
    return (
      <section className="ask-unavailable">
        {project && <DocumentCards files={files} />}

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
      className="ask-panel"
      data-scope={project ? "project" : "file"}
      aria-label={project ? "Ask this project" : "Ask this document"}
    >
      <div className="ask-reader">
        {project && (
          <h2 className="scope-documents-heading">
            Project Documents ({files.length})
          </h2>
        )}
        {project && <DocumentCards files={files} />}
        <div className="ask-conversation">
          <div
            className="ask-exchanges"
            role="region"
            aria-label="Question exchanges"
          >
            {exchanges.length === 0 && (
              <div className="ask-empty">
                <Image
                  src="/logo/logo.png"
                  alt=""
                  aria-hidden="true"
                  width={64}
                  height={64}
                  className="ask-empty-logo"
                  unoptimized
                />
                <h2>
                  {project
                    ? "Ask your project documents"
                    : "Ask about this document"}
                </h2>
                <p>Ask a question to find answers grounded in your sources.</p>
              </div>
            )}
            {exchanges.map((exchange) => {
              const sourcePrefix = panelId + "-" + exchange.id;
              const isComplete =
                exchange.status === "answered" ||
                exchange.status === "abstained";
              return (
                <article
                  key={exchange.id}
                  className="ask-exchange"
                  aria-label={"Question: " + exchange.question}
                >
                  <div className="question-row">
                    <span
                      className="message-avatar user-avatar"
                      aria-hidden="true"
                    >
                      {userInitial}
                    </span>
                    <h3 className="question-bubble">{exchange.question}</h3>
                  </div>
                  <div className="assistant-row">
                    <span
                      className="message-avatar assistant-avatar"
                      aria-hidden="true"
                    >
                      <Image
                        src="/logo/logo.png"
                        alt=""
                        width={24}
                        height={24}
                        unoptimized
                      />
                    </span>
                    <div className="assistant-content">
                      <div className="answer-surface">
                        <p
                          role="status"
                          className={
                            isComplete && exchange.status === "answered"
                              ? "sr-only"
                              : "exchange-status"
                          }
                        >
                          {EXCHANGE_LABELS[exchange.status]}
                        </p>
                        {isComplete ? (
                          <AnswerMarkdown
                            text={exchange.text}
                            citations={exchange.citations}
                            sourcePrefix={sourcePrefix}
                          />
                        ) : (
                          <p className="whitespace-pre-wrap wrap-break-word leading-7">
                            {exchange.text || "Waiting for an answer…"}
                          </p>
                        )}
                        {exchange.error && (
                          <p role="alert" className="field-error">
                            {exchange.error.message} Partial output is
                            incomplete and has no trusted sources.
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
                      </div>
                      {isComplete && exchange.citations.length > 0 && (
                        <div className="sources" aria-label="Sources">
                          <h4>Sources ({exchange.citations.length})</h4>
                          <div className="source-grid">
                            {exchange.citations.map((citation) => (
                              <details
                                key={citation.sourceId}
                                id={sourcePrefix + "-" + citation.sourceId}
                                className="source-excerpt"
                                open
                              >
                                <summary>
                                  <span className="source-id">
                                    {citation.sourceId}
                                  </span>
                                  <FileIcon
                                    mimeType={
                                      files.find(
                                        (item) => item.id === citation.fileId,
                                      )?.mimeType ??
                                      (citation.pageStart === null
                                        ? "text/plain"
                                        : "application/pdf")
                                    }
                                  />
                                  <span className="source-title">
                                    {citation.fileName}
                                    <span className="source-location">
                                      {citation.pageStart === null
                                        ? "TXT source"
                                        : "Physical PDF " +
                                          (citation.pageStart ===
                                          citation.pageEnd
                                            ? "page " + citation.pageStart
                                            : "pages " +
                                              citation.pageStart +
                                              "–" +
                                              citation.pageEnd)}
                                    </span>
                                  </span>
                                </summary>
                                <blockquote>{citation.excerpt}</blockquote>
                              </details>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
            <div ref={end} className="ask-end" />
          </div>
        </div>
      </div>
      <form onSubmit={submitAsk} className="ask-composer" noValidate>
        <div className="composer-input">
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <textarea
            id="question"
            rows={1}
            placeholder="Ask Anything"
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
          <div className="composer-actions">
            {isPending && (
              <button
                type="button"
                className="composer-stop"
                onClick={stop}
                aria-label="Stop"
                title="Stop answer"
              >
                <Square aria-hidden="true" />
              </button>
            )}
            <button
              className="composer-send"
              disabled={isPending}
              aria-label={project ? "Ask project" : "Ask document"}
              title={project ? "Ask project" : "Ask document"}
            >
              <Send aria-hidden="true" />
            </button>
          </div>
        </div>
        <p
          id="question-error"
          role={errors.question ? "alert" : undefined}
          className="field-error"
        >
          {errors.question?.message}
        </p>
        <p id="question-help" className="composer-help">
          Independent Questions · 2000 Characters · Ctrl + Enter Send. Source
          Excerpts
        </p>
      </form>
    </section>
  );
}
