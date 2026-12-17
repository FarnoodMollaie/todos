import { useMutation } from "@tanstack/react-query";
import { http } from "../../../../components/apiServices";
import { endpoints } from "../../../../components/apiServices/endpoints";
import type {
  ForgotPasswordPayload,
  PasswordRecoveryResponse,
} from "../../types/passwordRecovery.types";

export const useForgotPassword = () => {
  const {
    mutate: forgotPassword,
    isPending: isSending,
    ...mutation
  } = useMutation({
    mutationFn: async (payload: ForgotPasswordPayload) => {
      const result = await http.post<PasswordRecoveryResponse>(
        endpoints.forgotPasswordEndpoint,
        payload,
      );

      if (!result.isSuccess) {
        throw new Error(result.message);
      }

      return result;
    },
  });

  return { forgotPassword, isSending, ...mutation };
};
