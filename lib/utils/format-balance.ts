import { formatUnits } from "viem";

/**
 * Formats a raw on-chain amount (smallest unit) for display.
 * Rounds DOWN (never shows more than the user has), trims trailing zeros,
 * adds en-US thousands separators, and shows "< 0.0001"-style dust for tiny non-zero amounts.
 * Stays in strings/bigint throughout — no Number conversion, so it's exact at any size.
 */
export function formatBalance(
  value: bigint,
  decimals: number,
  { maxDecimals = 4 }: { maxDecimals?: number } = {},
): string {
  if (value === 0n) return "0";

  const [whole = "0", rawFraction = ""] = formatUnits(value, decimals).split(".");
  const fraction = rawFraction.slice(0, maxDecimals).replace(/0+$/, "");

  if (whole === "0" && fraction === "") {
    return maxDecimals === 0 ? "< 1" : `< 0.${"0".repeat(maxDecimals - 1)}1`;
  }

  const wholeWithSeparators = BigInt(whole).toLocaleString("en-US");
  return fraction === "" ? wholeWithSeparators : `${wholeWithSeparators}.${fraction}`;
}
