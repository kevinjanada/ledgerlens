"use client"

import { Tx } from "@/lib/blockscout";
import { truncateAddress } from "@/lib/utils/truncate-address";
import React, { useState } from "react";
import { formatEther, Address, isAddressEqual } from "viem";

export function TxList({ address, items }: { address: Address, items: Tx[] }) {
  const [status, setStatus] = useState<string | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLUListElement>) => {
    if (!(e.target instanceof Element)) return;

    const button = e.target.closest("button[data-action]");

    if (button == null) return;
    if (!(e.currentTarget.contains(button))) return;
    if (!(button instanceof HTMLButtonElement)) return;

    const { action, value } = button.dataset;

    if (value == undefined) return;

    switch (action) {
      case "copy-hash":
        navigator.clipboard.writeText(value)
          .then(() => {
            setStatus("Copied hash")
            setTimeout(() => setStatus(null), 200);
          })
          .catch(err => console.log(`copy-hash writeText error: ${err}`))
        break;
      case "copy-address":
        navigator.clipboard.writeText(value)
          .then(() => {
            setStatus("Copied address");
            setTimeout(() => setStatus(null), 200);
          })
          .catch(err => console.log(`copy-address writeText error: ${err}`));
        break;
    }
  }

  const getDirection = (tx: Tx): "in" | "out" | null => {
    if (isAddressEqual(tx.from.hash, address)) return "out";
    if (!!tx.to && isAddressEqual(tx.to?.hash, address)) return "in";
    return null;
  }

  return (
    <ul onClick={handleClick}>
      <p aria-live="polite">{status}</p>
      {items.map((tx: Tx) => {
        return (
          <li key={tx.hash} className="my-4">
            <div>hash: {truncateAddress(tx.hash)}</div>
            <div>
              from: {truncateAddress(tx.from.hash)} {'->'} to: {tx.to ? truncateAddress(tx.to?.hash) : '-'}
            </div>
            <div>value: {formatEther(BigInt(tx.value))}</div>
            <div>status: {tx.status}</div>
            <div>timestamp: {tx.timestamp}</div>
            <div>
              <button data-action="copy-hash" data-value={tx.hash}>Copy Hash</button>
              {getDirection(tx) == "in" && <button data-action="copy-address" data-value={tx.from.hash}>Copy Address</button>}
              {getDirection(tx) == "out" && <button data-action="copy-address" data-value={tx.to?.hash}>Copy Address</button>}
            </div>
          </li>
        )
      })}
    </ul>
  );
}
