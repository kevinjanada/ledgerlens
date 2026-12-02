import type { Metadata } from "next";
import { truncateAddress } from "@/lib/utils/truncate-address";
import { Balances } from "@/components/balances";
import { Transactions } from "@/components/transactions";
import { TxListSkeleton } from "@/components/tx-list";
import { notFound } from "next/navigation";
import { getAddress, isAddress } from "viem";
import { Suspense } from "react";

export async function generateMetadata({ params }: PageProps<"/address/[address]">): Promise<Metadata> {
  const { address } = await params;
  if (!isAddress(address)) return { title: "Invalid address" };
  return { title: truncateAddress(getAddress(address)) };
}

export default async function AddressPage({ params }: PageProps<"/address/[address]">) {
  const { address } = await params;
  if (isAddress(address)) {
    const validAddress = getAddress(address);
    return (
      <div className="flex flex-col flex-1 items-center font-sans bg-background text-foreground">
        <main className="flex flex-1 flex-col gap-6 w-full max-w-3xl py-12 px-4 sm:px-8">
          <Balances address={validAddress} />
          <Suspense fallback={<TxListSkeleton />}>
            <Transactions address={validAddress} />
          </Suspense>
        </main>
      </div>
    )
  } else {
    return notFound();
  }
}
