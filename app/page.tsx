import { SearchBox } from "@/components/search-box";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const EXAMPLES = [
  { label: "vitalik.eth", address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  { label: "WETH contract", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2" },
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16 sm:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Ledgerlens</h1>
        <p className="text-muted-foreground">
          Look up any EVM wallet: balances on Ethereum, Base, Optimism and Arbitrum, plus its latest transactions.
        </p>
      </div>

      <SearchBox />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>Try:</span>
        {EXAMPLES.map(e => (
          <Button key={e.address} variant="outline" size="sm" asChild>
            <Link href={`/address/${e.address}`}>{e.label}</Link>
          </Button>
        ))}
      </div>
    </main>
  );
}
