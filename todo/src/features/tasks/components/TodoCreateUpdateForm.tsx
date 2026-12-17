
import { useEffect, useState, type FormEvent } from "react";
import { Plus, Loader2, Pencil } from "lucide-react";
import { useCreateTask } from "../api/useCreateTask";
import { useUpdateTask } from "../api/useUpdateTask";
import type { ITaskData } from "../types/todo.types";

type TodoCreateUpdateForm = {
  onCancel?: () => void;
  isEditMode: boolean;
  selectedTask: ITaskData | null;
  setSelectedTask: React.Dispatch<
    React.SetStateAction<ITaskData | null>
  >;
};

const TodoCreateUpdateForm = ({
  onCancel,
  isEditMode = false,
  selectedTask,
  setSelectedTask,
}: TodoCreateUpdateForm) => {
  const { createTask, isCreatingTask } = useCreateTask();
  const { updateTask, isUpdatingTask } = useUpdateTask();

  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");

  const isPending = isCreatingTask || isUpdatingTask;

  useEffect(() => {
    if (isEditMode && selectedTask) {
      setTitle(selectedTask.title);
      setStartDate(selectedTask.startDate?.slice(0, 10) ?? "");
      setEndDate(selectedTask.endDate?.slice(0, 10) ?? "");
    } else {
      setTitle("");
      setStartDate("");
      setEndDate("");
      setSelectedTask(null);
    }

    setError("");
  }, [isEditMode, selectedTask, setSelectedTask]);

  const resetForm = () => {
    setTitle("");
    setStartDate("");
    setEndDate("");
    setError("");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    if (trimmedTitle.length > 120) {
      setError("Task title must be 120 characters or fewer.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Start date and end date are required.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    setError("");

    const payload = {
      title: trimmedTitle,
      startDate,
      endDate,
    };

    if (isEditMode) {
      if (!selectedTask?._id) {
        setError("No task selected.");
        return;
      }

      updateTask(
        {
          id: selectedTask._id,
          ...payload,
        },
        {
          onSuccess: (result) => {
            if (result.isSuccess) {
              onCancel?.();
            } else {
              setError("Failed to update task.");
            }
          },
          onError: () => {
            setError("Failed to update task.");
          },
        },
      );
    } else {
      createTask(payload, {
        onSuccess: (result) => {
          if (result.isSuccess) {
            resetForm();
          } else {
            setError("Failed to create task.");
          }
        },
        onError: () => {
          setError("Failed to create task.");
        },
      });
    }
  };

  const inputClassName =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-50";

  return (
    <form onSubmit={handleSubmit}>
      {/* Task title */}
      <div className="mb-6">
        <label
          htmlFor="todo-title"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Task title
        </label>

        <input
          id="todo-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="e.g. Learn NestJS authentication"
          maxLength={120}
          required
          disabled={isPending}
          className={`${inputClassName} placeholder:text-slate-400`}
        />

        <div className="mt-2 flex justify-between text-xs text-slate-400">
          <span>Give your task a clear, descriptive name.</span>
          <span>{title.length}/120</span>
        </div>
      </div>

      {/* Date fields */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Start date */}
        <div>
          <label
            htmlFor="todo-start-date"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Start date
          </label>

          <input
            id="todo-start-date"
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setError("");
            }}
            required
            disabled={isPending}
            className={inputClassName}
          />
        </div>

        {/* End date */}
        <div>
          <label
            htmlFor="todo-end-date"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            End date
          </label>

          <input
            id="todo-end-date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => {
              setEndDate(e.target.value);
              setError("");
            }}
            required
            disabled={isPending}
            className={inputClassName}
          />
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={
            isPending ||
            !title.trim() ||
            !startDate ||
            !endDate
          }
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              {isCreatingTask ? "Creating..." : "Updating..."}
            </>
          ) : (
            <>
              {isEditMode ? (
                <Pencil size={17} />
              ) : (
                <Plus size={17} />
              )}

              {isEditMode ? "Update Task" : "Create Task"}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default TodoCreateUpdateForm;
