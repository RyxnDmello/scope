import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema } from "@validators/auth.validator";

import useAuth from "./useAuth";

export default function useLogin() {
  const { login, error, isPending } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const submitLogin = handleSubmit(async (input) => {
    await login(input).catch(() => {});
  });

  return {
    error,
    errors,
    isPending,
    register,
    submitLogin,
  };
}
