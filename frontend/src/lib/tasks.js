// Display labels for the enum values used by the API.
export const STATUS_LABELS = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

export const PRIORITY_LABELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

// Color classes per value, used for the priority badge and status dropdown.
export const PRIORITY_STYLES = {
  LOW: "border-slate-200 bg-slate-50 text-slate-700",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-800",
  HIGH: "border-red-200 bg-red-50 text-red-700",
};

export const STATUS_STYLES = {
  TODO: "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100",
  IN_PROGRESS: "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100",
  DONE: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
};

export const TITLE_MAX_LENGTH = 100;
