import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import {
  updateSchema,
  type FileDto,
  type UpdateInput,
} from "@validators/file.validator";

import ClientError, { abortedError } from "@errors/ClientError";

export default function useUpdateFile(file: FileDto, onSuccess?: () => void) {
  const client = useClient();
  const { request } = useFetch();

  const busy = useRef(false);

  const {
    reset,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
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
      return await fileService.update(request, file.id, input);
    } finally {
      if (client.store.getState().sessionGeneration === generation) {
        void client.queryClient.invalidateQueries({
          queryKey: fileKeys.lists(generation),
        });

        void client.queryClient.invalidateQueries({
          queryKey: fileKeys.detail(generation, file.id),
        });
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
    await update(input)
      .then(() => onSuccess?.())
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
