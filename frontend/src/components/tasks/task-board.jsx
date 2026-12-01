"use client";

import { Loader2Icon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STATUS_LABELS } from "@/lib/tasks";
import { deleteTask, getTasks, updateTaskStatus } from "@/services/task-service";

const FILTERS = { ALL: "All", ...STATUS_LABELS };

export function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  // Fetch tasks whenever the filter changes (or on retry).
  useEffect(() => {
    let ignore = false;

    getTasks(filter === "ALL" ? undefined : filter)
      .then((data) => {
        if (!ignore) setTasks(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    // Ignore responses from a previous filter if the user switched quickly.
    return () => {
      ignore = true;
    };
  }, [filter, reloadKey]);

  function reload(nextFilter = filter) {
    setIsLoading(true);
    setError(null);
    setFilter(nextFilter);
    setReloadKey((key) => key + 1);
  }

  const matchesFilter = (task) => filter === "ALL" || task.status === filter;

  function handleCreated(task) {
    if (matchesFilter(task)) setTasks((current) => [task, ...current]);
  }

  async function handleStatusChange(id, status) {
    try {
      const updated = await updateTaskStatus(id, status);
      setTasks((current) =>
        matchesFilter(updated)
          ? current.map((task) => (task.id === id ? updated : task))
          : current.filter((task) => task.id !== id),
      );
      toast.success(`Moved to ${STATUS_LABELS[updated.status]}`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
      toast.success("Task deleted");
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Task Tracker</h1>
          <p className="mt-1 text-muted-foreground">Create tasks, track their progress and stay organised.</p>
        </div>
        <Button size="lg" onClick={() => setCreateOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          Create Task
        </Button>
      </header>

      <Tabs value={filter} onValueChange={(value) => reload(value)}>
        <TabsList className="w-full sm:w-fit">
          {Object.entries(FILTERS).map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.keys(FILTERS).map((value) => (
          <TabsContent key={value} value={value} className="mt-4">
            <TaskList
              tasks={tasks}
              filterLabel={filter === "ALL" ? null : FILTERS[filter]}
              isLoading={isLoading}
              error={error}
              onRetry={() => reload()}
              onCreate={() => setCreateOpen(true)}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          </TabsContent>
        ))}
      </Tabs>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={handleCreated} />
    </div>
  );
}

function TaskList({ tasks, filterLabel, isLoading, error, onRetry, onCreate, onStatusChange, onDelete }) {
  if (isLoading) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
        <Loader2Icon className="size-5 animate-spin" aria-hidden="true" />
        Loading tasks...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
        <p className="font-medium">Couldn&apos;t load tasks</p>
        <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
        <p className="font-medium">{filterLabel ? `No tasks in ${filterLabel}` : "No tasks yet"}</p>
        <p className="text-sm text-muted-foreground">
          {filterLabel ? "Try another filter or create a new task." : "Create your first task to get started."}
        </p>
        {!filterLabel && <Button onClick={onCreate}>Create Task</Button>}
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onStatusChange={onStatusChange} onDelete={onDelete} />
      ))}
    </ul>
  );
}
