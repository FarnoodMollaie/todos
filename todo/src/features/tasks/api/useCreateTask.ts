
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../../../components/apiServices";
import { endpoints } from "../../../components/apiServices/endpoints";
import type { ResponseTypes } from "../../../shared/types/responseTypes";

type CreateTaskPayload = {
  title: string;
  startDate: string;
  endDate: string;
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  const {
    mutate: createTask,
    isPending: isCreatingTask,
  } = useMutation({
    mutationFn: async (payload: CreateTaskPayload) => {
      const result = await http.post<ResponseTypes>(
        endpoints.createTask,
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

  return { createTask, isCreatingTask };
};
