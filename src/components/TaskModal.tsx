"use client";

import { useState, useEffect } from "react";
import { encryptClient, decryptClient } from "@/lib/client-encryption";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]),
});

type TaskFormData = z.infer<typeof schema>;

export default function TaskModal({
  isOpen,
  onClose,
  onSuccess,
  task
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task: any | null; // null for create, object for edit
}) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<TaskFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      status: "Pending",
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (task) {
        // Edit mode
        reset({
          title: task.title,
          description: task.description ? decryptClient(task.description) : "",
          status: task.status,
        });
      } else {
        // Create mode
        reset({
          title: "",
          description: "",
          status: "Pending",
        });
      }
    }
  }, [isOpen, task, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data: TaskFormData) => {
    setLoading(true);
    try {
      const encryptedDescription = data.description ? encryptClient(data.description) : "";
      
      const payload = {
        title: data.title,
        description: encryptedDescription,
        status: data.status,
      };

      const url = task ? `/api/tasks/${task._id}` : "/api/tasks";
      const method = task ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.error);
      }

      toast.success(task ? "Task updated!" : "Task created!");
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/80 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-700/50 transform transition-all">
        <h2 className="text-2xl font-bold text-white mb-6">
          {task ? "Edit Task" : "Create Task"}
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
            <input
              type="text"
              {...register("title")}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-emerald-500 text-white placeholder-gray-500"
              placeholder="Task title"
            />
            {errors.title && <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description (E2E Encrypted)</label>
            <textarea
              {...register("description")}
              rows={4}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-emerald-500 text-white placeholder-gray-500 resize-none"
              placeholder="Enter sensitive details here..."
            ></textarea>
            <p className="mt-1 text-xs text-emerald-400 opacity-80">This field is encrypted before leaving your browser.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
            <select
              {...register("status")}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-emerald-500 text-white"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-lg shadow disabled:opacity-50 flex items-center justify-center transition-colors"
            >
              {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
