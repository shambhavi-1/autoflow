import { useEffect } from "react";

import { getStoredToken } from "../api/client";

export function useSSE(jobId, enabled, onEvent) {
  useEffect(() => {
    if (!jobId || !enabled || !onEvent) {
      return undefined;
    }

    const controller = new AbortController();
    const token = getStoredToken();

    async function connect() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"}/api/stream/${jobId}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            signal: controller.signal,
          },
        );
        if (!response.ok || !response.body) {
          throw new Error("Unable to open live log stream.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";
          events.forEach((chunk) => {
            const eventType =
              chunk
                .split("\n")
                .find((line) => line.startsWith("event:"))
                ?.replace("event:", "")
                .trim() || "message";
            const data = chunk
              .split("\n")
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.replace("data:", "").trim())
              .join("\n");
            if (data) {
              onEvent({ event: eventType, data });
            }
          });
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        onEvent({
          event: "error",
          data: error.message || "Live log stream disconnected.",
        });
      }
    }

    connect();
    return () => controller.abort();
  }, [enabled, jobId, onEvent]);
}
