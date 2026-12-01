import { describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useRecentSearches, MAX_LENGTH } from "./use-recent-searches";
import { getAddress, numberToHex } from "viem";

describe("use recent searches", () => {
  it("add prepends to results", () => {
    const { result } = renderHook(() => useRecentSearches())
    act(() => result.current.add({ address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', searchedAt: 1 }))
    expect(result.current.recents.length).toBe(1);
  });

  it(`limits to MAX_LENGTH = ${MAX_LENGTH}`, () => {
    const { result } = renderHook(() => useRecentSearches());
    for (let i = 0; i < MAX_LENGTH + 1; i++) {
      const addr = getAddress(numberToHex(i, { size: 20 }));
      act(() => result.current.add({ address: addr, searchedAt: i }));
    }
    expect(result.current.recents.length).toBe(MAX_LENGTH);
  })
});

// TODO: handle other cases
