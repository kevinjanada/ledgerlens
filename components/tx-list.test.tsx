import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Address } from "viem";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GetTxError, getTransactions, type Tx, type TxPage } from "@/lib/blockscout";
import { TxList } from "./tx-list";

// Keep the real types and GetTxError; replace only the network call.
vi.mock("@/lib/blockscout", async importOriginal => ({
  ...(await importOriginal<typeof import("@/lib/blockscout")>()),
  getTransactions: vi.fn(),
}));
const mockGetTransactions = vi.mocked(getTransactions);

const WALLET: Address = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
const OTHER: Address = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";

function makeTx(hash: `0x${string}`): Tx {
  return {
    hash,
    from: { hash: OTHER },
    to: { hash: WALLET },
    value: "0",
    timestamp: "2026-12-01T14:03:11.000000Z",
    status: "ok",
    fee: { value: "0" },
  };
}

function renderList(initialPage: TxPage) {
  // retry: false — otherwise a failed page retries 3× with backoff (~7 s) before erroring.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <TxList address={WALLET} initialPage={initialPage} />
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockGetTransactions.mockReset();
  // jsdom has no IntersectionObserver. A no-op stub: these tests drive the button by clicking.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

describe("TxList infinite scroll", () => {
  it("renders the server page without fetching", () => {
    renderList({ items: [makeTx("0x01")], nextPageParams: null });

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("That's all the transactions.")).toBeInTheDocument();
    expect(mockGetTransactions).not.toHaveBeenCalled();
  });

  it("loads the next page with the cursor from the last one", async () => {
    const cursor = { block_number: 26462218, index: 266 };
    mockGetTransactions.mockResolvedValueOnce({ items: [makeTx("0x02")], nextPageParams: null });
    renderList({ items: [makeTx("0x01")], nextPageParams: cursor });

    await userEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByText("That's all the transactions.")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(mockGetTransactions).toHaveBeenCalledWith(WALLET, cursor);
  });

  it("shows Retry when the next page fails, and recovers on click", async () => {
    mockGetTransactions
      .mockRejectedValueOnce(new GetTxError("getTransactions failed (500)"))
      .mockResolvedValueOnce({ items: [makeTx("0x02")], nextPageParams: null });
    renderList({ items: [makeTx("0x01")], nextPageParams: { index: 1 } });

    await userEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.getByText("Couldn't load more transactions.")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1); // loaded rows stay

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("That's all the transactions.")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(mockGetTransactions).toHaveBeenCalledTimes(2);
  });

  it("drops a tx that appears on two pages", async () => {
    // A pending tx can shift across a page boundary between requests.
    mockGetTransactions.mockResolvedValueOnce({ items: [makeTx("0x01"), makeTx("0x02")], nextPageParams: null });
    renderList({ items: [makeTx("0x01")], nextPageParams: { index: 1 } });

    await userEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByText("That's all the transactions.")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
