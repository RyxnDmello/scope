import { useForm } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import type { AskResult } from "@validators/rag.validator";
import { questionSchema, type FileDto } from "@validators/file.validator";

import ClientError, { safeError } from "@errors/ClientError";

type ExchangeStatus =
  "streaming" | "answered" | "abstained" | "failed" | "canceled";

interface Exchange {
  id: number;
  text: string;
  fileId: string;
  question: string;
  generation: number;
  revisionId: string;
  error?: ClientError;
  citations: AskResult["citations"];
  status: ExchangeStatus;
}

/** Page-visit exchanges only; no effect submits a question or restores history. */
export default function useAsk(file: FileDto | undefined) {
  const client = useClient();
  const { request } = useFetch();

  const authStatus = useAuthStore((state) => state.status);
  const generation = useAuthStore((state) => state.sessionGeneration);

  const [isPending, setPending] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);

  const sequence = useRef(0);
  const lifetime = useRef(0);
  const active = useRef<AbortController | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      question: "",
    },
  });

  const stop = () => {
    active.current?.abort();
    active.current = null;
    setPending(false);
    setExchanges((previous) =>
      previous.map((exchange) =>
        exchange.status === "streaming"
          ? {
              ...exchange,
              status: "canceled",
            }
          : exchange,
      ),
    );
  };

  const ask = async (question: string) => {
    if (
      active.current ||
      authStatus !== "authenticated" ||
      file?.status !== "ready"
    ) {
      return;
    }

    const controller = new AbortController();

    const id = ++sequence.current;
    const visit = lifetime.current;

    active.current = controller;
    setPending(true);
    setExchanges((previous) => [
      ...previous,
      {
        id,
        question,
        text: "",
        generation,
        citations: [],
        fileId: file.id,
        revisionId: file.revisionId,
        status: "streaming",
      },
    ]);

    const current = () =>
      !controller.signal.aborted &&
      lifetime.current === visit &&
      client.store.getState().sessionGeneration === generation;

    const onDelta = (text: string) => {
      if (current()) {
        setExchanges((previous) =>
          previous.map((exchange) =>
            exchange.id === id
              ? {
                  ...exchange,
                  text: exchange.text + text,
                }
              : exchange,
          ),
        );
      }
    };

    try {
      const result = await fileService.ask(
        request,
        {
          fileId: file.id,
          revisionId: file.revisionId,
          mimeType: file.mimeType,
        },
        question,
        onDelta,
        controller.signal,
      );

      if (current()) {
        setExchanges((previous) =>
          previous.map((exchange) =>
            exchange.id === id
              ? {
                  ...exchange,
                  ...result,
                }
              : exchange,
          ),
        );
      }
    } catch (error) {
      if (current()) {
        setExchanges((previous) =>
          previous.map((exchange) =>
            exchange.id === id
              ? {
                  ...exchange,
                  status: "failed",
                  citations: [],
                  error: safeError(error),
                }
              : exchange,
          ),
        );
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  };

  const submitAsk = handleSubmit(async ({ question }) => {
    await ask(question);
    reset();
  });

  useEffect(() => {
    lifetime.current++;
    setExchanges([]);
    setPending(false);

    const unsubscribe = client.watchFileRetirement((fileId) => {
      if (fileId === file?.id) {
        lifetime.current++;
        active.current?.abort();
        active.current = null;
        setExchanges([]);
        setPending(false);
      }
    });

    return () => {
      lifetime.current++;
      active.current?.abort();
      active.current = null;
      unsubscribe();
    };
  }, [client, generation, file?.id, file?.revisionId, file?.status]);

  // Derived gating also hides a retired exchange before effects run.
  const visible =
    authStatus === "authenticated"
      ? exchanges.filter(
          (exchange) =>
            exchange.generation === generation &&
            exchange.fileId === file?.id &&
            exchange.revisionId === file?.revisionId,
        )
      : [];

  return {
    errors,
    isPending,
    exchanges: visible,
    ask,
    stop,
    submitAsk,
    register,
  };
}
