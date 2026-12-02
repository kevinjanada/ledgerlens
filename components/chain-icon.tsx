import type { SupportedChainId } from "@/lib/chains";
import {
  NetworkArbitrumOne,
  NetworkBase,
  NetworkBaseSepolia,
  NetworkEthereum,
  NetworkOptimism,
} from "@web3icons/react";
import { arbitrum, base, baseSepolia, mainnet, optimism } from "viem/chains";

// Record<SupportedChainId, …> makes adding a chain to lib/chains.ts without an icon a type error.
const ICONS: Record<SupportedChainId, typeof NetworkEthereum> = {
  [mainnet.id]: NetworkEthereum,
  [base.id]: NetworkBase,
  [optimism.id]: NetworkOptimism,
  [arbitrum.id]: NetworkArbitrumOne,
  [baseSepolia.id]: NetworkBaseSepolia,
};

export function ChainIcon({ chainId, size = 20 }: { chainId: SupportedChainId; size?: number }) {
  const Icon = ICONS[chainId];
  // Decorative: the chain name is always rendered next to it.
  return <Icon variant="branded" size={size} aria-hidden="true" focusable="false" />;
}
