"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getTransactions, PageParams, TxPage } from "@/lib/blockscout";
import { toTxView, type TxKind } from "@/lib/tx";
import { formatBalance } from "@/lib/utils/format-balance";
import { truncateAddress } from "@/lib/utils/truncate-address";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";
import { Address } from "viem";

const SKELETON_ROWS = 5;

// Label before the counterparty address. Only kinds that can have one.
const COUNTERPARTY_LABEL: Partial<Record<TxKind, string>> = {
  in: "From: ",
  out: "To: ",
  create: "Deployed by: ", // this wallet is the contract; the counterparty deployed it
};

const KIND_BADGE: Record<TxKind, { label: string; variant: "secondary" | "outline" }> = {
  in: { label: "IN", variant: "secondary" },
  out: { label: "OUT", variant: "outline" },
  self: { label: "SELF", variant: "outline" },
  create: { label: "CREATE", variant: "outline" },
};

export function TxList({ address, initialPage }: { address: Address, initialPage: TxPage }) {
  const handleClick = (e: React.MouseEvent<HTMLUListElement>) => {
    if (!(e.target instanceof Element)) return;

    const button = e.target.closest("button[data-action]");

    if (!(button instanceof HTMLButtonElement)) return;
    if (!(e.currentTarget.contains(button))) return;

    const { action, value } = button.dataset;

    if (value == undefined) return;

    switch (action) {
      case "copy-hash":
      case "copy-address": {
        const label = action === "copy-hash" ? "Transaction hash" : "Address";
        navigator.clipboard.writeText(value)
          .then(() => toast.success(`${label} copied`))
          .catch(err => {
            console.error(`${action} writeText error:`, err);
            toast.error("Couldn't copy to clipboard");
          });
        break;
      }
    }
  }


  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery({
    queryKey: ["txs", address],
    queryFn: ({ pageParam }) => getTransactions(address, pageParam ?? undefined),
    initialPageParam: null as PageParams | null,
    getNextPageParam: last => last.nextPageParams,
    initialData: { pages: [initialPage], pageParams: [null] },
    staleTime: 60_000,
  });

  const seen = new Set<string>();
  const rows = data.pages
    .flatMap(page => page.items)
    .filter(tx => !seen.has(tx.hash) && seen.add(tx.hash))
    .map(tx => ({ tx, view: toTxView(tx, address) }))
    .filter(({ view }) => view.involvesWallet);

  const sentinelRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && fetchNextPage(),
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  return (
    <TxCard>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No transactions yet.</p>
      ) : (
        <ul onClick={handleClick} className="flex flex-col gap-2">
          {rows.map(({ tx, view }) => {
            const { counterparty } = view;
            const badge = KIND_BADGE[view.kind];

            return (
              <li key={tx.hash} className="rounded-lg border p-3 transition-colors hover:bg-muted/50">
                {/* Row 1: kind and amount */}
                <div className="flex items-center justify-between gap-3">
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                  <span className="font-mono text-sm font-medium whitespace-nowrap tabular-nums">
                    {formatBalance(view.value, 18)} ETH
                  </span>
                </div>

                {/* Row 2: counterparty */}
                <div className="mt-2 flex min-w-0 items-center gap-1">
                  {counterparty ? (
                    <>
                      <span className="text-sm text-muted-foreground">{COUNTERPARTY_LABEL[view.kind]}</span>
                      <Link href={`/address/${counterparty}`} className="font-mono text-sm hover:underline">
                        <FullOnDesktop value={counterparty} />
                      </Link>
                      <CopyButton action="copy-address" value={counterparty} label="Copy address" />
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {view.kind === "self" ? "Sent to itself" : "Contract creation"}
                    </span>
                  )}
                </div>

                {/* Row 3: hash */}
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={`https://eth.blockscout.com/tx/${tx.hash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="whitespace-nowrap font-mono hover:underline"
                      >
                        Hash: <FullOnDesktop value={tx.hash} />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[min(90vw,34rem)] break-all font-mono md:hidden">{tx.hash}</TooltipContent>
                  </Tooltip>
                  <CopyButton action="copy-hash" value={tx.hash} label="Copy transaction hash" />
                </div>

                {/* Row 4: when, plus status if it isn't a plain success */}
                <div className="flex min-h-5 my-2 items-center justify-between gap-3 text-xs text-muted-foreground">
                  {/* Checks tx.timestamp (not view.state) so TS narrows it to string.
                      Fixed UTC string: identical on server and client, so no hydration mismatch. */}
                  {tx.timestamp !== null ? (
                    <time dateTime={tx.timestamp} className="whitespace-nowrap">
                      {formatUtc(tx.timestamp)} UTC
                    </time>
                  ) : "-"}
                  {view.state === "failed" && <Badge variant="destructive">Failed</Badge>}
                  {/* Mempool tx: no block yet, so no time beside it — ml-auto keeps the badge right. */}
                  {view.state === "pending" && <Badge variant="outline" className="ml-auto">Pending</Badge>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {/* TODO(wiring): infinite scroll — "Load more" button doubling as IntersectionObserver sentinel goes here. */}
      {hasNextPage ? (
        <div className="mt-4 flex flex-col items-center gap-2">
          {isFetchNextPageError && <p className="text-sm text-destructive">Couldn't load more transactions.</p>}
          <Button ref={sentinelRef} variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Retry" : "Load more"}
          </Button>
        </div>
      ) : rows.length > 0 && (
        <p className="mt-4 text-center text-sm text-muted-foreground">That's all the transactions.</p>
      )}
    </TxCard>
  );
}

export function TxListSkeleton() {
  return (
    <TxCard>
      <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading transactions">
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <li key={i} className="rounded-lg border p-3">
            {/* Mirrors the 4 rows of a real card, so nothing jumps when data arrives. */}
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-10 rounded-full" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="mt-2 h-5 w-32" />
            <Skeleton className="mt-1 h-4 w-36" />
            <Skeleton className="mt-1 h-4 w-32" />
          </li>
        ))}
      </ul>
    </TxCard>
  );
}

function TxCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Transactions</CardTitle>
        <CardDescription>Latest activity on Ethereum</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function CopyButton({ action, value, label }: { action: "copy-hash" | "copy-address", value: string, label: string }) {
  // No onClick: the <ul>'s delegated handler picks this up via data-action / data-value.
  return (
    <Button type="button" variant="ghost" size="icon-xs" data-action={action} data-value={value} aria-label={label}>
      <Copy />
    </Button>
  );
}

// Truncated on phones, full from md (768px) up — where a 66-char hash fits the card.
// display:none on the hidden copy, so screen readers only read one of them.
function FullOnDesktop({ value }: { value: `0x${string}` }) {
  return (
    <>
      <span className="md:hidden">{truncateAddress(value)}</span>
      <span className="hidden md:inline">{value}</span>
    </>
  );
}

// "2026-12-01T14:03:11.000000Z" → "2026-12-01 14:03"
function formatUtc(iso: string) {
  return iso.slice(0, 16).replace("T", " ");
}
