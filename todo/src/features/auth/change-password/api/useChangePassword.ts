import { useMutation } from "@tanstack/react-query";
import { http } from "../../../../components/apiServices";
import { endpoints } from "../../../../components/apiServices/endpoints";
import type { ResponseTypes } from "../../../../shared/types/responseTypes";

type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

type ChangePasswordResponse = ResponseTypes & {
  data: { message: string };
};

export const useChangePassword = () => {
  const {
    mutate: changePassword,
    isPending: isChanging,
    ...mutation
  } = useMutation({
    mutationFn: async (payload: ChangePasswordPayload) => {
      const result = await http.post<ChangePasswordResponse>(
        endpoints.changePasswordEndpoint,
        payload,
      );

      if (!result.isSuccess) {
        throw new Error(result.message);
      }

      return result;
    },
    retry: false,
  });

  return { changePassword, isChanging, ...mutation };
};
