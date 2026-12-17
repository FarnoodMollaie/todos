import { useMutation } from "@tanstack/react-query";
import { http } from "../../../../components/apiServices";
import { endpoints } from "../../../../components/apiServices/endpoints";
import type {
  PasswordRecoveryResponse,
  ResetPasswordPayload,
} from "../../types/passwordRecovery.types";

export const useResetPassword = () => {
  const {
    mutate: resetPassword,
    isPending: isResetting,
    ...mutation
  } = useMutation({
    mutationFn: async (payload: ResetPasswordPayload) => {
      const result = await http.post<PasswordRecoveryResponse>(
        endpoints.resetPasswordEndpoint,
        payload,
      );

      if (!result.isSuccess) {
        throw new Error(result.message);
      }

      return result;
    },
  });

  return { resetPassword, isResetting, ...mutation };
};
