import { Address, Hex } from "viem";

export type Tx = {
  hash: Hex;
  from: { hash: Address };
  to: { hash: Address } | null;
  value: string;
  timestamp: string | null; // ISO string; null while the tx is pending in the mempool
  status: "ok" | "error" | null; // null while pending
  fee: { value: string };
};

export class GetTxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GetTxError";
  }
};

export async function getTransactions(address: Address): Promise<Tx[]> {
  const url = `https://eth.blockscout.com/api/v2/addresses/${address}/transactions`;
  const res = await fetch(url)
  if (!res.ok) {
    throw new GetTxError(`getTransactions failed (${res.status}) for ${address}`);
  }
  const body = await res.json(); // TODO(day5): parse with zod
  return body.items;
}
