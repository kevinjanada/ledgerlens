import { describe, expect, it } from "vitest";
import { formatBalance } from "./format-balance";

const ETH = 10n ** 18n;

describe("formatBalance", () => {
  it.each<[string, bigint, number, { maxDecimals?: number } | undefined, string]>([
    ["zero", 0n, 18, undefined, "0"],
    ["exactly 1 ETH (no fraction from formatUnits)", ETH, 18, undefined, "1"],
    ["trims trailing zeros", 15n * 10n ** 17n, 18, undefined, "1.5"],
    ["cuts to 4 decimals by default", 1234567890123456789n, 18, undefined, "1.2345"],
    ["rounds down, never up", 999999999999999999n, 18, undefined, "0.9999"],
    ["keeps leading zeros in the fraction", 5n * 10n ** 14n, 18, undefined, "0.0005"],
    ["trims zeros only after slicing", 500000000000000001n, 18, undefined, "0.5"],
    ["dust shows a less-than marker", 5n, 18, undefined, "< 0.0001"],
    ["just below the smallest shown digit is dust", 10n ** 14n - 1n, 18, undefined, "< 0.0001"],
    ["smallest shown digit is not dust", 10n ** 14n, 18, undefined, "0.0001"],
    ["thousands separators", 12345n * ETH, 18, undefined, "12,345"],
    ["separators with a fraction", 1234567n * ETH + 89n * 10n ** 16n, 18, undefined, "1,234,567.89"],
    ["exact for values beyond Number precision", 123456789012345678901234n * ETH, 18, undefined, "123,456,789,012,345,678,901,234"],
    ["respects decimals (USDC, 6)", 1234567n, 6, undefined, "1.2345"],
    ["respects maxDecimals", 1234567890123456789n, 18, { maxDecimals: 2 }, "1.23"],
    ["dust string follows maxDecimals", 5n, 18, { maxDecimals: 2 }, "< 0.01"],
    ["maxDecimals 0 shows the whole part only", 15n * 10n ** 17n, 18, { maxDecimals: 0 }, "1"],
    ["maxDecimals 0 dust", 5n, 18, { maxDecimals: 0 }, "< 1"],
  ])("%s", (_name, value, decimals, opts, expected) => {
    expect(formatBalance(value, decimals, opts)).toBe(expected);
  });

  it("works without the options argument", () => {
    expect(formatBalance(ETH, 18)).toBe("1");
  });
});
