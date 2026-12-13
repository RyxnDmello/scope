import remarkGfm from "remark-gfm";
import Markdown from "react-markdown";

import type { AskResult } from "@validators/rag.validator";

interface AnswerMarkdownProps {
  text: string;
  sourcePrefix: string;
  citations: AskResult["citations"];
}

export default function AnswerMarkdown({
  text,
  citations,
  sourcePrefix,
}: AnswerMarkdownProps) {
  const sources = new Set(citations.map((citation) => citation.sourceId));

  const rendered = text.replace(
    /\[(S(?:[1-9]|1[0-2]))\]/g,
    (marker, sourceId: string) => {
      if (!sources.has(sourceId)) {
        return marker;
      }

      return "[" + sourceId + "](#" + sourcePrefix + "-" + sourceId + ")";
    },
  );

  const inspectSource = (sourceId: string) => {
    const element = document.getElementById(sourcePrefix + "-" + sourceId);

    if (element instanceof HTMLDetailsElement) {
      element.open = true;
      element.querySelector("summary")?.focus();
      element.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <div className="answer-markdown">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img", "input"]}
        urlTransform={(url) =>
          url.startsWith("#" + sourcePrefix + "-") ? url : ""
        }
        components={{
          a: ({ href, children }) => {
            const sourceId = typeof children === "string" ? children : "";

            if (
              sources.has(sourceId) &&
              href === "#" + sourcePrefix + "-" + sourceId
            ) {
              return (
                <button
                  className="citation-marker"
                  onClick={() => inspectSource(sourceId)}
                  aria-label={"Inspect source " + sourceId}
                >
                  [{sourceId}]
                </button>
              );
            }

            return <span>{children}</span>;
          },
        }}
      >
        {rendered}
      </Markdown>
    </div>
  );
}
