import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";

import fileService from "@services/file.service";

import {
  updateSchema,
  type FileDto,
  type UpdateInput,
} from "@validators/file.validator";

import ClientError, { abortedError } from "@errors/ClientError";

import { cancelFileReads, invalidateFile } from "./reconcile";

export default function useUpdateFile(file: FileDto, onSuccess?: () => void) {
  const busy = useRef(false);

  const mounted = useRef(true);

  const client = useClient();

  const { request } = useFetch();

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const {
    reset,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
    resolver: zodResolver(updateSchema),
    defaultValues: {
      name: file.name,
      description: file.description,
    },
  });

  const updateFile = async (input: UpdateInput) => {
    if (
      (input.name === undefined || input.name.trim() === file.name) &&
      (input.description === undefined ||
        input.description === file.description)
    ) {
      throw new ClientError(
        "Change the name or description",
        "VALIDATION_ERROR",
        "validation",
      );
    }

    const generation = client.store.getState().sessionGeneration;

    try {
      await cancelFileReads(client, generation, file.id, file.projectId);

      if (
        generation !== client.store.getState().sessionGeneration ||
        !mounted.current
      ) {
        throw abortedError();
      }

      return await fileService.update(
        request,
        file.id,
        input,
        undefined,
        file.projectId,
      );
    } finally {
      if (client.store.getState().sessionGeneration === generation) {
        await invalidateFile(client, generation, file.id, file.projectId);
      }
    }
  };

  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: updateFile,
  });

  const update = async (input: UpdateInput) => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    try {
      return await mutateAsync(input);
    } finally {
      busy.current = false;
    }
  };

  const submitUpdate = handleSubmit(async (input) => {
    const generation = client.store.getState().sessionGeneration;

    await update(input)
      .then(() => {
        if (
          mounted.current &&
          generation === client.store.getState().sessionGeneration
        ) {
          onSuccess?.();
        }
      })
      .catch(() => {});
  });

  useEffect(() => {
    if (!busy.current) {
      reset({ name: file.name, description: file.description });
    }
  }, [file.id, file.name, file.description, reset]);

  return {
    error,
    errors,
    isPending,
    update,
    register,
    submitUpdate,
  };
}
