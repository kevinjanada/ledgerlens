"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tx } from "@/lib/blockscout";
import { formatBalance } from "@/lib/utils/format-balance";
import { truncateAddress } from "@/lib/utils/truncate-address";
import { Copy } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";
import { Address, isAddressEqual } from "viem";

const SKELETON_ROWS = 5;

export function TxList({ address, items }: { address: Address, items: Tx[] }) {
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

  // TODO(wiring): replace with toTxView(tx, address) from lib/tx.ts
  // (kinds: in | out | self | create — computed once per row).
  const getDirection = (tx: Tx): "in" | "out" | null => {
    if (isAddressEqual(tx.from.hash, address)) return "out";
    if (tx.to && isAddressEqual(tx.to.hash, address)) return "in";
    return null;
  }

  return (
    <TxCard>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No transactions yet.</p>
      ) : (
        <ul onClick={handleClick} className="flex flex-col gap-2">
          {items.map(tx => {
            const direction = getDirection(tx);
            const counterparty = direction === "in" ? tx.from.hash : tx.to?.hash;

            return (
              <li key={tx.hash} className="rounded-lg border p-3 transition-colors hover:bg-muted/50">
                {/* Line 1: who and how much */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    {direction === "in" && <Badge variant="secondary">IN</Badge>}
                    {direction === "out" && <Badge variant="outline">OUT</Badge>}
                    {counterparty ? (
                      <span className="flex items-center gap-1">
                        <Link href={`/address/${counterparty}`} className="font-mono text-sm hover:underline">
                          {truncateAddress(counterparty)}
                        </Link>
                        <CopyButton action="copy-address" value={counterparty} label="Copy address" />
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Contract creation</span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-sm font-medium tabular-nums">
                    {formatBalance(BigInt(tx.value), 18)} ETH
                  </span>
                </div>

                {/* Line 2: which tx and when */}
                <div className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span className="flex min-w-0 items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a
                          href={`https://eth.blockscout.com/tx/${tx.hash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono hover:underline"
                        >
                          Hash: {truncateAddress(tx.hash)}
                        </a>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[min(90vw,34rem)] break-all font-mono">{tx.hash}</TooltipContent>
                    </Tooltip>
                    <CopyButton action="copy-hash" value={tx.hash} label="Copy transaction hash" />
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {tx.status === "error" && <Badge variant="destructive">Failed</Badge>}
                    {tx.timestamp === null ? (
                      // Still in the mempool: Blockscout has no block, so no timestamp or status yet.
                      <Badge variant="outline">Pending</Badge>
                    ) : (
                      // Fixed UTC string: identical on server and client, so no hydration mismatch.
                      <time dateTime={tx.timestamp} className="whitespace-nowrap">{formatUtc(tx.timestamp)} UTC</time>
                    )}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {/* TODO(wiring): infinite scroll — "Load more" button doubling as IntersectionObserver sentinel goes here. */}
    </TxCard>
  );
}

export function TxListSkeleton() {
  return (
    <TxCard>
      <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading transactions">
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <li key={i} className="rounded-lg border p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-10 rounded-full" />
                <Skeleton className="h-5 w-28" />
              </div>
              <Skeleton className="h-5 w-20" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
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

// "2026-12-01T14:03:11.000000Z" → "2026-12-01 14:03"
function formatUtc(iso: string) {
  return iso.slice(0, 16).replace("T", " ");
}
