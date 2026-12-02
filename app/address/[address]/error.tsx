"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function AddressError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-12 sm:px-8">
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Couldn&apos;t load this address</AlertTitle>
        <AlertDescription>
          The data provider didn&apos;t respond. This is usually temporary — try again in a moment.
        </AlertDescription>
      </Alert>
      <div className="flex gap-2">
        <Button type="button" onClick={() => reset()}>
          <RefreshCw />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Back to search</Link>
        </Button>
      </div>
    </main>
  );
}
