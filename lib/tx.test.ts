import { describe, expect, it } from "vitest";
import type { Address } from "viem";
import type { Tx } from "./blockscout";
import { toTxView, type TxView } from "./tx";

const WALLET: Address = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
const OTHER: Address = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
const OTHER2: Address = "0xdAC17F958D2ee523a2206206994597C13D831ec7";

// A confirmed, successful tx; each test overrides only what it's about.
function makeTx(overrides: Partial<Tx> = {}): Tx {
  return {
    hash: "0xabc",
    from: { hash: OTHER },
    to: { hash: WALLET },
    value: "0",
    timestamp: "2026-12-01T14:03:11.000000Z",
    status: "ok",
    fee: { value: "0" },
    ...overrides,
  };
}

describe("toTxView", () => {
  describe("kind and counterparty", () => {
    it.each<[string, Partial<Tx>, Pick<TxView, "kind" | "counterparty">]>([
      ["incoming", { from: { hash: OTHER }, to: { hash: WALLET } }, { kind: "in", counterparty: OTHER }],
      ["outgoing", { from: { hash: WALLET }, to: { hash: OTHER } }, { kind: "out", counterparty: OTHER }],
      ["self-send", { from: { hash: WALLET }, to: { hash: WALLET } }, { kind: "self", counterparty: null }],
      ["creation by this wallet", { from: { hash: WALLET }, to: null }, { kind: "create", counterparty: null }],
      ["this wallet is the created contract", { from: { hash: OTHER }, to: null }, { kind: "create", counterparty: OTHER }],
    ])("%s", (_, overrides, expected) => {
      expect(toTxView(makeTx(overrides), WALLET)).toMatchObject(expected);
    });

    it.each<[string, Partial<Tx>]>([
      ["incoming", { from: { hash: OTHER }, to: { hash: WALLET } }],
      ["outgoing", { from: { hash: WALLET }, to: { hash: OTHER } }],
      ["self-send", { from: { hash: WALLET }, to: { hash: WALLET } }],
      ["creation", { from: { hash: OTHER }, to: null }],
    ])("%s involves the wallet", (_, overrides) => {
      expect(toTxView(makeTx(overrides), WALLET).involvesWallet).toBe(true);
    });

    it("flags a tx where the wallet is neither sender nor recipient", () => {
      const tx = makeTx({ from: { hash: OTHER }, to: { hash: OTHER2 } });
      expect(toTxView(tx, WALLET).involvesWallet).toBe(false);
    });

    it("compares addresses case-insensitively", () => {
      const tx = makeTx({ from: { hash: WALLET }, to: { hash: OTHER } });
      expect(toTxView(tx, WALLET.toLowerCase() as Address).kind).toBe("out");
    });

    it("detects a self-send even when the cases differ", () => {
      const tx = makeTx({ from: { hash: WALLET }, to: { hash: WALLET.toLowerCase() as Address } });
      expect(toTxView(tx, WALLET).kind).toBe("self");
    });
  });

  describe("state", () => {
    it.each<[string, Partial<Tx>, TxView["state"]]>([
      ["confirmed and ok", {}, "ok"],
      ["confirmed and reverted", { status: "error" }, "failed"],
      ["pending (no timestamp, no status)", { timestamp: null, status: null }, "pending"],
      ["pending wins over a status", { timestamp: null, status: "error" }, "pending"],
    ])("%s", (_, overrides, expected) => {
      expect(toTxView(makeTx(overrides), WALLET).state).toBe(expected);
    });
  });

  describe("value", () => {
    it("parses wei to bigint without precision loss", () => {
      // 2^53 + 1 — a Number would round this.
      const tx = makeTx({ value: "9007199254740993" });
      expect(toTxView(tx, WALLET).value).toBe(9007199254740993n);
    });

    it("parses 1 ETH", () => {
      expect(toTxView(makeTx({ value: "1000000000000000000" }), WALLET).value).toBe(10n ** 18n);
    });
  });
});
