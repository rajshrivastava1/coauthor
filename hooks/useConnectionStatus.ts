"use client";

import { useEffect, useState } from "react";

export type ConnectionStatus =
  | "online"
  | "offline"
  | "syncing"
  | "restored"
  | "connecting";

export function useConnectionStatus(
  provider: any,
  pendingCount: number,
  isSyncing: boolean,
) {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    setMounted(true);

    if (typeof navigator !== "undefined") {
      setStatus(navigator.onLine ? "connecting" : "offline");
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (isSyncing) {
      setStatus("syncing");
    }
  }, [mounted, isSyncing]);

  useEffect(() => {
    if (!mounted) return;

    function handleOnline() {
      setStatus(pendingCount > 0 ? "syncing" : "restored");

      window.setTimeout(() => {
        setStatus("connecting");
      }, 1200);
    }

    function handleOffline() {
      setStatus("offline");
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [mounted, pendingCount]);

  useEffect(() => {
    if (!mounted) return;
    if (!provider?.on) return;

    const handler = ({ status: providerStatus }: { status: string }) => {
      if (providerStatus === "connected") {
        setStatus("online");
        return;
      }

      if (providerStatus === "connecting") {
        setStatus("connecting");
        return;
      }

      if (providerStatus === "disconnected") {
        setStatus(
          typeof navigator !== "undefined" && navigator.onLine
            ? "connecting"
            : "offline",
        );
      }
    };

    provider.on("status", handler);

    return () => {
      provider.off?.("status", handler);
    };
  }, [mounted, provider]);

  return {
    mounted,
    status,
    pendingCount,
  };
}
