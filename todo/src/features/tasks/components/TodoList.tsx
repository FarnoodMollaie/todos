
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  ListTodo,
  Pen,
  Trash2,
} from "lucide-react";
import { useDeleteTask } from "../api/useDeleteTask";
import { useUpdateTask } from "../api/useUpdateTask";
import type { ITaskData } from "../types/todo.types";

const formatDate = (date?: string) => {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const TodoList = ({
  setIsEditMode,
  setOpenCreateUpdateModal,
  setSelectedTask,
  tasksList,
}: {
  setIsEditMode: (data: boolean) => void;
  setOpenCreateUpdateModal: (data: boolean) => void;
  setSelectedTask: React.Dispatch<
    React.SetStateAction<ITaskData | null>
  >;
  tasksList: ITaskData[];
}) => {
  const { deleteTask } = useDeleteTask();
  const { updateTask } = useUpdateTask();

  return (
    <div className="divide-y divide-slate-100">
      {tasksList?.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="mb-4 rounded-2xl bg-slate-100 p-5">
            <ListTodo size={30} className="text-slate-400" />
          </div>

          <h3 className="font-semibold">No tasks found</h3>

          <p className="mt-2 text-sm text-slate-400">
            Try changing the filter or adding a new task.
          </p>
        </div>
      ) : (
        tasksList?.map((todo) => (
          <div
            key={todo._id}
            className="group flex items-center gap-4 px-6 py-5 transition hover:bg-slate-50"
          >
            {/* Completion button */}
            <button
              type="button"
              onClick={() =>
                updateTask({
                  id: todo._id,
                  completed: !todo.completed,
                })
              }
              aria-label={
                todo.completed
                  ? "Mark task as incomplete"
                  : "Mark task as complete"
              }
              className="shrink-0 cursor-pointer"
            >
              {todo.completed ? (
                <CheckCircle2
                  size={23}
                  className="text-emerald-500"
                />
              ) : (
                <Circle
                  size={23}
                  className="text-slate-300 transition hover:text-indigo-500"
                />
              )}
            </button>

            {/* Task information */}
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-medium ${
                  todo.completed
                    ? "text-slate-400 line-through"
                    : "text-slate-800"
                }`}
              >
                {todo.title}
              </p>

              {/* Start and end dates */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <CalendarDays size={14} className="shrink-0" />

                <span>
                  {formatDate(todo.startDate)}
                </span>

                <span className="text-slate-300">–</span>

                <span>
                  {formatDate(todo.endDate)}
                </span>
              </div>
            </div>

            {/* Task status */}
            <span
              className={`hidden rounded-full px-3 py-1 text-xs font-medium sm:block ${
                todo.completed
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {todo.completed ? "Completed" : "In progress"}
            </span>

            {/* Edit button */}
            <button
              type="button"
              onClick={() => {
                setSelectedTask(todo);
                setIsEditMode(true);
                setOpenCreateUpdateModal(true);
              }}
              aria-label={`Update ${todo.title}`}
              className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-500"
            >
              <Pen size={18} />
            </button>

            {/* Delete button */}
            <button
              type="button"
              onClick={() => deleteTask(todo._id)}
              aria-label={`Delete ${todo.title}`}
              className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default TodoList;
