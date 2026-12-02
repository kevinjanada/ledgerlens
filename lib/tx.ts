import { Tx } from "./blockscout";
import { type Address, isAddressEqual } from "viem";

export type TxKind = "in" | "out" | "self" | "create";
export type TxState = "pending" | "failed" | "ok";

export type TxView = {
  kind: TxKind;
  // The other side of the tx, for the row's link. null when there is none:
  // a self-send, or a contract creation sent by this wallet.
  counterparty: Address | null;
  state: TxState;
  value: bigint; // wei, parsed once here
  // false when the wallet is neither sender nor recipient. kind/counterparty
  // are then meaningless — consumers should filter these rows out.
  involvesWallet: boolean;
};

/**
 * Turns a raw Blockscout tx into what a row needs, from `wallet`'s point of view.
 * Pure: no React, no formatting — rows just read the result.
 */
export function toTxView(tx: Tx, wallet: Address): TxView {
  const isWallet = (a: Address) => isAddressEqual(a, wallet);

  // Pending first: a mempool tx has no timestamp and no status yet.
  const state: TxState =
    tx.timestamp === null ? "pending" : tx.status === "error" ? "failed" : "ok";
  const value = BigInt(tx.value);

  const from = tx.from.hash;
  const to = tx.to?.hash ?? null;

  // Order matters — first match wins.

  // Contract creation (no recipient). Either this wallet deployed it, or this
  // wallet IS the deployed contract — then the deployer is the counterparty.
  if (to === null) {
    return { kind: "create", counterparty: isWallet(from) ? null : from, state, value, involvesWallet: true };
  }

  // Before "out": a self-send also matches "from is the wallet".
  if (isWallet(from) && isWallet(to)) {
    return { kind: "self", counterparty: null, state, value, involvesWallet: true };
  }

  if (isWallet(from)) {
    return { kind: "out", counterparty: to, state, value, involvesWallet: true };
  }

  // Neither side is the wallet (shouldn't happen for this endpoint). Flag it
  // instead of throwing: one odd row must not crash the page.
  return { kind: "in", counterparty: from, state, value, involvesWallet: isWallet(to) };
}
