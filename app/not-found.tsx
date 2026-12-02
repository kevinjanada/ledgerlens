import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-4 px-4 py-12 sm:px-8">
      <h1 className="text-2xl font-semibold">Nothing here</h1>
      <p className="text-muted-foreground">
        That isn&apos;t a valid EVM address. Addresses start with <code className="font-mono">0x</code> followed by 40 hex characters.
      </p>
      <Button asChild>
        <Link href="/">Back to search</Link>
      </Button>
    </main>
  );
}
