"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePublicClient, useWatchContractEvent } from "wagmi";
import { parseEventLogs, type Log } from "viem";
import {
  HAS_DEPLOYED_ADDRESS,
  PRAISE_BOARD_ABI,
  PRAISE_BOARD_ADDRESS,
  PRAISE_BOARD_DEPLOY_BLOCK,
} from "@/lib/contract";

export type Tip = {
  key: string;
  from: `0x${string}`;
  amount: bigint;
  note: string;
  timestamp: bigint;
  txHash: `0x${string}`;
};

function toTip(log: any): Tip | null {
  const { from, amount, note, timestamp } = log.args;
  if (
    from === undefined ||
    amount === undefined ||
    note === undefined ||
    timestamp === undefined ||
    !log.transactionHash ||
    log.logIndex === null
  ) {
    return null;
  }
  return {
    key: `${log.transactionHash}-${log.logIndex}`,
    from,
    amount,
    note,
    timestamp,
    txHash: log.transactionHash,
  };
}

/**
 * The wall is rebuilt entirely from decoded `Tipped` logs — a backfill on
 * mount plus a live subscription for anything that lands afterward. There
 * is deliberately no locally-authored "optimistic" entry: nothing renders
 * for a tip until it has an actual log (historical, live-watched, or
 * decoded straight off the sender's own receipt via `reconcile`).
 */
export function usePraiseBoardTips() {
  const publicClient = usePublicClient();
  const [tips, setTips] = useState<Tip[]>([]);
  const seen = useRef<Set<string>>(new Set());

  const merge = useCallback((incoming: (Tip | null)[]) => {
    const fresh = incoming.filter(
      (t): t is Tip => t !== null && !seen.current.has(t.key)
    );
    if (fresh.length === 0) return;
    fresh.forEach((t) => seen.current.add(t.key));
    setTips((prev) =>
      [...prev, ...fresh].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
    );
  }, []);

  useEffect(() => {
    if (!publicClient || !HAS_DEPLOYED_ADDRESS) return;
    let cancelled = false;

    publicClient
      .getContractEvents({
        address: PRAISE_BOARD_ADDRESS,
        abi: PRAISE_BOARD_ABI,
        eventName: "Tipped",
        fromBlock: PRAISE_BOARD_DEPLOY_BLOCK,
        toBlock: "latest",
      })
      .then((logs) => {
        if (cancelled) return;
        merge(logs.map(toTip));
      })
      .catch((err) => {
        console.error("Failed to backfill Tipped events:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [publicClient, merge]);

  useWatchContractEvent({
    address: PRAISE_BOARD_ADDRESS,
    abi: PRAISE_BOARD_ABI,
    eventName: "Tipped",
    enabled: HAS_DEPLOYED_ADDRESS,
    onLogs(logs) {
      merge(logs.map(toTip));
    },
  });

  /** Decode Tipped logs straight off a confirmed receipt (used right after
   * the sender's own transaction confirms, so their own tip doesn't wait
   * on the watcher's poll interval to reconcile). */
  const reconcile = useCallback(
    (logs: Log[]) => {
      const decoded = parseEventLogs({
        abi: PRAISE_BOARD_ABI,
        eventName: "Tipped",
        logs,
      });
      merge(decoded.map(toTip));
    },
    [merge]
  );

  return { tips, reconcile };
}
