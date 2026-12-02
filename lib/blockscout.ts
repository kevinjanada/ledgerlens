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

const PAGE_SIZE = 10;

export type PageParams = Record<string, string | number>;

export type TxPage = {
  items: Tx[];
  nextPageParams: PageParams | null; // null = last page
};

// Raw response as we assume it: each item has at least Tx's fields (plus ~10 KB we drop).
// TODO(day5): replace with a zod schema, which also checks this at runtime.
type RawTxPage = { items: Tx[]; next_page_params: PageParams | null };

export class GetTxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GetTxError";
  }
};

export async function getTransactions(address: Address, pageParam?: PageParams): Promise<TxPage> {
  const query = new URLSearchParams({ items_count: String(PAGE_SIZE) });
  for (const [k, v] of Object.entries(pageParam ?? {})) query.set(k, String(v));

  const url = `https://eth.blockscout.com/api/v2/addresses/${address}/transactions?${query}`;
  const res = await fetch(url)

  if (!res.ok) {
    throw new GetTxError(`getTransactions failed (${res.status}) for ${address}`);
  }
  const body: RawTxPage = await res.json(); // trusted, not checked — TODO(day5): parse with zod

  const items = body.items.map((t): Tx => ({
    hash: t.hash,
    from: { hash: t.from.hash },
    to: t.to ? { hash: t.to.hash } : null,
    value: t.value,
    timestamp: t.timestamp,
    status: t.status,
    fee: { value: t.fee.value },
  }));

  return { items, nextPageParams: body.next_page_params ?? null };
}
