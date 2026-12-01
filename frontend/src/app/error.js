"use client";

import { Button } from "@/components/ui/button";

export default function Error({ retry }) {
  return (
    <div role="alert" className="m-auto flex flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
