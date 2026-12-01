"use client";

import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRIORITY_LABELS, PRIORITY_STYLES, STATUS_LABELS, STATUS_STYLES } from "@/lib/tasks";
import { cn } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function TaskCard({ task, onStatusChange, onDelete }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function handleStatusChange(status) {
    if (status === task.status) return;
    setIsUpdating(true);
    await onStatusChange(task.id, status);
    setIsUpdating(false);
  }

  async function handleDelete() {
    setIsDeleting(true);
    const deleted = await onDelete(task.id);
    // On success this card unmounts; otherwise let the user retry or cancel.
    if (!deleted) setIsDeleting(false);
  }

  return (
    <li className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={task.status === "DONE" ? "font-medium break-words text-muted-foreground line-through" : "font-medium break-words"}>
            {task.title}
          </h3>
          <Badge variant="outline" className={PRIORITY_STYLES[task.priority]}>
            {PRIORITY_LABELS[task.priority]} priority
          </Badge>
        </div>
        {task.description && (
          <p className="text-sm break-words whitespace-pre-line text-muted-foreground">{task.description}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Created <time dateTime={task.createdAt}>{dateFormatter.format(new Date(task.createdAt))}</time>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Select items={STATUS_LABELS} value={task.status} onValueChange={handleStatusChange} disabled={isUpdating || isDeleting}>
          <SelectTrigger className={cn("w-36 font-medium", STATUS_STYLES[task.status])} aria-label={`Status of ${task.title}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setConfirmOpen(true)}
          disabled={isUpdating || isDeleting}
          aria-label={`Delete ${task.title}`}
        >
          <Trash2Icon />
        </Button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !isDeleting && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{task.title}&rdquo; will be permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
