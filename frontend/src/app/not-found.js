import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="m-auto flex flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <Link href="/" className={buttonVariants()}>
        Go home
      </Link>
    </div>
  );
}
