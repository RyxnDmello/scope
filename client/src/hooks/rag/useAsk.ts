import { useForm } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";
import useFileAvailability from "@hooks/files/useFileAvailability";

import fileService from "@services/file.service";
import projectService from "@services/project.service";

import { projectKeys } from "@config/query.config";

import type {
  AskScope,
  AskResult,
  FileAskScope,
} from "@validators/rag.validator";
import { questionSchema, type FileDto } from "@validators/file.validator";

import ClientError, { safeError, abortedError } from "@errors/ClientError";

export interface ProjectAskTarget {
  kind: "project";
  projectId: string;
  files: readonly FileDto[];
}

type Target = FileDto | ProjectAskTarget;

type ExchangeStatus =
  "streaming" | "answered" | "abstained" | "failed" | "canceled";

interface Exchange {
  id: number;
  text: string;
  question: string;
  generation: number;
  scopeId: string;
  files: readonly FileAskScope[];
  error?: ClientError;
  citations: AskResult["citations"];
  status: ExchangeStatus;
}

const isProject = (target: Target | undefined): target is ProjectAskTarget =>
  !!target && "kind" in target && target.kind === "project";

const descriptor = (file: FileDto): FileAskScope =>
  Object.freeze({
    fileId: file.id,
    revisionId: file.revisionId,
    mimeType: file.mimeType,
  });

const matches = (
  files: readonly FileAskScope[],
  observed: readonly FileDto[],
) =>
  files.every((captured) =>
    observed.some(
      (file) =>
        file.id === captured.fileId &&
        file.revisionId === captured.revisionId &&
        file.mimeType === captured.mimeType &&
        file.status === "ready",
    ),
  );

/** Independent page-visit exchanges; the snapshot is consistency checking only. */
export default function useAsk(target: Target | undefined) {
  const client = useClient();

  const { request } = useFetch();

  const authStatus = useAuthStore((state) => state.status);

  const generation = useAuthStore((state) => state.sessionGeneration);

  const project = isProject(target);

  const scopeId = project ? target.projectId : target?.id;

  const files = project ? target.files : target ? [target] : [];

  const availability = useFileAvailability(
    project ? undefined : scopeId,
    project ? scopeId : undefined,
  );

  const [isPending, setPending] = useState(false);

  const [exchanges, setExchanges] = useState<Exchange[]>([]);

  const latest = useRef(files);

  const active = useRef<AbortController | null>(null);

  const activeFiles = useRef<readonly FileAskScope[]>([]);

  latest.current = files;

  const lifetime = useRef(0);

  const sequence = useRef(0);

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

  const retire = () => {
    lifetime.current++;
    active.current?.abort();
    active.current = null;
    activeFiles.current = [];

    setPending(false);
    setExchanges([]);
  };

  const stop = () => {
    active.current?.abort();
    active.current = null;
    activeFiles.current = [];

    setPending(false);

    setExchanges((previous) =>
      previous.map((exchange) =>
        exchange.status === "streaming"
          ? {
              ...exchange,
              status: "canceled",
              citations: [],
            }
          : exchange,
      ),
    );
  };

  const ask = async (question: string) => {
    if (
      active.current ||
      authStatus !== "authenticated" ||
      !scopeId ||
      availability.unavailable ||
      !files.some((file) => file.status === "ready")
    ) {
      return;
    }

    const controller = new AbortController();

    active.current = controller;

    activeFiles.current = files
      .filter((file) => file.status === "ready")
      .map(descriptor);

    const id = ++sequence.current;

    const visit = lifetime.current;

    const current = () =>
      !controller.signal.aborted &&
      lifetime.current === visit &&
      generation === client.store.getState().sessionGeneration;

    setPending(true);

    let captured: readonly FileAskScope[] = activeFiles.current;

    let added = false;

    const add = () => {
      if (!current()) {
        return;
      }

      added = true;

      setExchanges((previous) => [
        ...previous,
        {
          id,
          text: "",
          question,
          generation,
          scopeId,
          files: captured,
          citations: [],
          status: "streaming",
        },
      ]);
    };

    try {
      question = questionSchema.parse({
        question,
      }).question;

      let scope: AskScope;

      if (project) {
        const page = await projectService.members(
          request,
          scopeId,
          controller.signal,
        );

        if (!current()) {
          throw abortedError();
        }

        if (client.isProjectUnavailable(scopeId)) {
          throw abortedError();
        }

        captured = Object.freeze(
          page.files.filter((file) => file.status === "ready").map(descriptor),
        );

        if (!captured.length) {
          throw new ClientError(
            "No ready documents. Refresh project metadata before trying again.",
            "NOT_READY",
            "validation",
          );
        }

        activeFiles.current = captured;

        client.queryClient.setQueryData(
          projectKeys.members(generation, scopeId),
          page,
        );

        scope = {
          kind: "project",
          projectId: scopeId,
          files: captured,
        };
      } else {
        if (
          !target ||
          isProject(target) ||
          target.status !== "ready" ||
          client.isFileUnavailable(scopeId)
        ) {
          throw abortedError();
        }

        scope = {
          kind: "file",
          ...descriptor(target),
        };
      }

      add();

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

      const result =
        scope.kind === "project"
          ? await projectService.ask(
              request,
              scope,
              question,
              onDelta,
              controller.signal,
            )
          : await fileService.ask(
              request,
              scope,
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
        if (!added) {
          add();
        }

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
        activeFiles.current = [];
        setPending(false);
      }
    }
  };

  const submitAsk = handleSubmit(async ({ question }) => {
    const visit = lifetime.current;

    await ask(question);

    if (
      lifetime.current === visit &&
      generation === client.store.getState().sessionGeneration
    ) {
      reset();
    }
  });

  useEffect(() => {
    retire();

    const unwatchFile = client.watchFileRetirement((id) => {
      if (
        (!project && id === scopeId) ||
        activeFiles.current.some((file) => file.fileId === id) ||
        latest.current.some((file) => file.id === id)
      ) {
        retire();
      }
    });

    const unwatchProject = client.watchProjectRetirement((id) => {
      if (project && id === scopeId) {
        retire();
      }
    });

    return () => {
      lifetime.current++;
      active.current?.abort();
      active.current = null;
      unwatchFile();
      unwatchProject();
    };
    // Scope/session changes retire the visit, not every metadata object identity.
  }, [client, generation, project, scopeId]);

  const signature = files
    .map(
      (file) =>
        file.id +
        ":" +
        file.revisionId +
        ":" +
        file.mimeType +
        ":" +
        file.status,
    )
    .sort()
    .join("|");

  useEffect(() => {
    if (active.current && !matches(activeFiles.current, latest.current)) {
      lifetime.current++;
      active.current.abort();
      active.current = null;
      activeFiles.current = [];
      setPending(false);
    }

    setExchanges((previous) => {
      const next = previous.filter((exchange) =>
        matches(exchange.files, latest.current),
      );

      return next.length === previous.length ? previous : next;
    });
  }, [signature]);

  const visible =
    authStatus === "authenticated" && !availability.unavailable
      ? exchanges.filter(
          (exchange) =>
            exchange.generation === generation &&
            exchange.scopeId === scopeId &&
            matches(exchange.files, files),
        )
      : [];

  return {
    errors,
    isPending,
    exchanges: visible,
    ask,
    stop,
    register,
    submitAsk,
    unavailable:
      availability.unavailable ||
      !files.some((file) => file.status === "ready"),
  };
}
