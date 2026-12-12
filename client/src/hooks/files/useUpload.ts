import { useForm } from "react-hook-form";
import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { uploadSchema, type UploadInput } from "@validators/file.validator";

import { abortedError } from "@errors/ClientError";

export default function useUpload(onSuccess?: () => void) {
  const client = useClient();
  const { request } = useFetch();

  const busy = useRef(false);

  const sessionGeneration = useAuthStore((state) => state.sessionGeneration);

  const {
    reset,
    resetField,
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(uploadSchema),
  });

  const selectFile = (file: File | undefined) => {
    if (!file) {
      resetField("file");
      return;
    }

    setValue("file", file, { shouldValidate: true });
  };

  const uploadFile = async (input: UploadInput) => {
    const generation = client.store.getState().sessionGeneration;

    try {
      const uploaded = await fileService.upload(request, input);

      return {
        file: uploaded,
        generation,
      };
    } finally {
      if (client.store.getState().sessionGeneration === generation) {
        void client.queryClient.invalidateQueries({
          queryKey: fileKeys.lists(generation),
        });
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
    await upload(input)
      .then(() => {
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
    register,
    submitUpload,
  };
}
