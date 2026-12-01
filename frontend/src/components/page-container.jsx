import { cn } from "@/lib/utils";

export function PageContainer({ className, children }) {
  return (
    <div className={cn("mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6", className)}>
      {children}
    </div>
  );
}
