import { type Address } from "viem"
import { getTransactions } from "@/lib/blockscout"
import { TxList } from "./tx-list";


export async function Transactions({ address }: { address: Address }) {
  const txPage = await getTransactions(address);

  return <TxList address={address} initialPage={txPage} />
}
