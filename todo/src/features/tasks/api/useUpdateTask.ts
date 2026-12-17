
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import type { ResponseTypes } from "../../../shared/types/responseTypes";

type UpdateTaskPayload = {
  id: string;
  title?: string;
  completed?: boolean;
  startDate?: string;
  endDate?: string;
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  const {
    mutate: updateTask,
    isPending: isUpdatingTask,
  } = useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: UpdateTaskPayload) => {
      const result = await http.patch<ResponseTypes>(
        endpoints.updateTask(id),
        payload,
      );

      return result;
    },

    onSuccess: (result) => {
      if (result.isSuccess) {
        queryClient.invalidateQueries({
          queryKey: ["tasks"],
        });
      }
    },
  });

  return { updateTask, isUpdatingTask };
};
