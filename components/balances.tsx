"use client"

import { ChainIcon } from "@/components/chain-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getBalances, type ChainBalance } from "@/lib/balances";
import { formatBalance } from "@/lib/utils/format-balance";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Address } from "viem";

const SKELETON_ROWS = 3;

export function Balances({ address }: { address: Address }) {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({ queryKey: ["balances", address], queryFn: () => getBalances(address) });

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Balances</CardTitle>
        <CardDescription>Native balance across chains</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && <BalanceRowsSkeleton />}
        {isError && <p className="text-sm text-destructive">{error.message}</p>}
        {data && (
          <ul className="divide-y">
            {data.map(cb => <BalanceRow refetchHandler={refetch} isFetching={isFetching} key={cb.chainId} balance={cb} />)}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function BalanceRow({ balance, refetchHandler, isFetching }: { balance: ChainBalance, refetchHandler: () => void, isFetching: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="flex items-center gap-2 font-medium">
        <ChainIcon chainId={balance.chainId} />
        {balance.chainName}
      </span>

      {balance.status === "ok" ? (
        <span className="font-mono text-sm tabular-nums">
          {formatBalance(balance.value, balance.decimals)} {balance.symbol}
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{balance.message}</span>
          <Button disabled={isFetching} onClick={refetchHandler} variant="ghost" size="sm" type="button">
            <RefreshCw className={isFetching ? "animate-spin" : undefined} />
            Retry
          </Button>
        </span>
      )}
    </li>
  );
}

function BalanceRowsSkeleton() {
  return (
    <ul className="divide-y" aria-busy="true" aria-label="Loading balances">
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <li key={i} className="flex items-center justify-between py-3">
          <span className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className="h-5 w-24" />
          </span>
          <Skeleton className="h-5 w-32" />
        </li>
      ))}
    </ul>
  );
}
