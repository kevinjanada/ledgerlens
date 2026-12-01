import { Balances } from "@/components/balances";
import { notFound } from "next/navigation";
import { getAddress, isAddress } from "viem";

export default async function AddressPage({ params }: PageProps<"/address/[address]">) {
  const { address } = await params;
  if (isAddress(address)) {
    const validAddress = getAddress(address);
    return (
      <div className="flex flex-col flex-1 items-center justify-center font-sans bg-background text-foreground">
        <main className="flex flex-1 flex-col w-full max-w-3xl py-32 px-16 sm:items-start">
          <Balances address={validAddress} />
        </main>
      </div>
    )
  } else {
    return notFound();
  }
}
