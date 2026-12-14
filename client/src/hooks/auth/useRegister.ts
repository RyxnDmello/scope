import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { registerSchema } from "@validators/auth.validator";

import useAuth from "./useAuth";

export default function useRegister() {
  const { register: registerAccount, error, isPending } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const submitRegister = handleSubmit(async (input) => {
    await registerAccount(input).catch(() => {});
  });

  return {
    error,
    errors,
    isPending,
    register,
    submitRegister,
  };
}
