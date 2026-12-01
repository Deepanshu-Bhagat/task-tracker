"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PRIORITY_LABELS, TITLE_MAX_LENGTH } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { createTask } from "@/services/task-service";

const EMPTY_FORM = { title: "", description: "", priority: "MEDIUM" };

function validateTitle(title) {
  if (!title.trim()) return "Title is required";
  if (title.trim().length > TITLE_MAX_LENGTH) return `Title must be at most ${TITLE_MAX_LENGTH} characters`;
  return null;
}

export function CreateTaskDialog({ open, onOpenChange, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [titleError, setTitleError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "title") setTitleError(null);
  }

  function handleOpenChange(nextOpen) {
    if (isSubmitting) return;
    if (!nextOpen) {
      setForm(EMPTY_FORM);
      setTitleError(null);
    }
    onOpenChange(nextOpen);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const error = validateTitle(form.title);
    if (error) {
      setTitleError(error);
      return;
    }

    setIsSubmitting(true);
    try {
      const task = await createTask({
        title: form.title.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
      });
      toast.success("Task created");
      onCreated(task);
      setForm(EMPTY_FORM);
      onOpenChange(false);
    } catch (err) {
      if (err.errors?.title) {
        setTitleError(err.errors.title[0]);
      } else {
        toast.error(err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>New tasks start in To Do.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <Label htmlFor="task-title">Title</Label>
            <Input
              id="task-title"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="What needs to be done?"
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? "task-title-error task-title-count" : "task-title-count"}
              autoFocus
            />
            <div className="flex items-start justify-between gap-4 text-sm">
              <p id="task-title-error" className="text-destructive">
                {titleError}
              </p>
              <p
                id="task-title-count"
                className={cn(
                  "shrink-0 text-xs tabular-nums text-muted-foreground",
                  form.title.length >= TITLE_MAX_LENGTH && "font-medium text-destructive",
                )}
              >
                {form.title.length}/{TITLE_MAX_LENGTH}
              </p>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="task-description">
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="task-description"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Add more details"
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label id="task-priority-label">Priority</Label>
            <Select items={PRIORITY_LABELS} value={form.priority} onValueChange={(value) => updateField("priority", value)}>
              <SelectTrigger className="w-full" aria-labelledby="task-priority-label">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
