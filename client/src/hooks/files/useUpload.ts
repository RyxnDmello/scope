import { useController, useForm } from "react-hook-form";
import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";
import projectService from "@services/project.service";

import { fileKeys, projectKeys } from "@config/query.config";

import { uploadSchema, type UploadInput } from "@validators/file.validator";

import { abortedError } from "@errors/ClientError";

export default function useUpload(onSuccess?: () => void, projectId?: string) {
  const client = useClient();

  const busy = useRef(false);

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const sessionGeneration = useAuthStore((state) => state.sessionGeneration);

  const {
    reset,
    control,
    setError,
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
    resolver: zodResolver(uploadSchema),
  });

  const { field: selection } = useController({ control, name: "file" });

  const selectFile = (file: File | undefined, selectionError?: string) => {
    if (selectionError) {
      setValue("file", undefined, { shouldDirty: true });
      setError("file", { type: "selection", message: selectionError });
    } else {
      selection.onChange(file);
    }
  };

  const uploadFile = async (input: UploadInput) => {
    const generation = client.store.getState().sessionGeneration;

    try {
      const uploaded = projectId
        ? await projectService.upload(client.request, projectId, input)
        : await fileService.upload(client.request, input);

      return {
        file: uploaded,
        generation,
      };
    } finally {
      if (client.store.getState().sessionGeneration === generation) {
        void client.queryClient.invalidateQueries({
          queryKey: projectId
            ? projectKeys.members(generation, projectId)
            : fileKeys.lists(generation),
        });

        if (projectId) {
          void client.queryClient.invalidateQueries({
            queryKey: projectKeys.detail(generation, projectId),
          });
        }
      }
    }
  };

  const {
    error,
    isPending,
    data: result,
    mutateAsync,
    reset: resetMutation,
  } = useMutation({
    mutationFn: uploadFile,
  });

  const upload = async (input: UploadInput) => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    try {
      const result = await mutateAsync(input);

      return result.file;
    } finally {
      busy.current = false;
    }
  };

  const submitUpload = handleSubmit(async (input) => {
    const generation = client.store.getState().sessionGeneration;

    await upload(input)
      .then(() => {
        if (
          !mounted.current ||
          generation !== client.store.getState().sessionGeneration
        ) {
          return;
        }

        reset();
        onSuccess?.();
      })
      .catch(() => {});
  });

  useEffect(() => {
    resetMutation();
  }, [sessionGeneration, resetMutation]);

  const file =
    result?.generation === sessionGeneration ? result.file : undefined;

  return {
    file,
    error,
    errors,
    isPending,
    upload,
    setValue,
    selectFile,
    selectedFile:
      typeof File !== "undefined" && selection.value instanceof File
        ? selection.value
        : undefined,
    selectionRef: selection.ref,
    register,
    submitUpload,
  };
}
