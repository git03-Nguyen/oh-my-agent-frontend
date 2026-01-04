"use client";

import { useRenderToolCall } from "@copilotkit/react-core";
import { ToolCard } from "./ToolCard";

export function GetCurrentTimeTool() {
  useRenderToolCall({
    name: "get_current_time",
    description: "Fetches the current time for a timezone offset",
    parameters: [
      {
        name: "timezone",
        type: "number",
        description: "Timezone offset from UTC in hours",
        required: true,
      },
    ],
    render: ({ status, args, result }) => {
      const rawTimezone = args?.timezone;
      const timezone =
        typeof rawTimezone === "number" ? rawTimezone : Number(rawTimezone);
      const hasTimezone = Number.isFinite(timezone);
      const offsetLabel = hasTimezone
        ? `UTC${timezone >= 0 ? "+" : ""}${timezone}`
        : "UTC";
      const isRunning = status === "inProgress";
      const statusLabel = isRunning ? "Running" : "Complete";

      if (isRunning) {
        return (
          <ToolCard
            icon="🕒"
            toolName="get_current_time"
            statusLabel={statusLabel}
            isRunning={true}
          >
            <div>Looking up the current time for {offsetLabel}...</div>
          </ToolCard>
        );
      }

      const rawResult = typeof result === "string" ? result : "";
      const normalizedResult = rawResult.includes(" ")
        ? rawResult.replace(" ", "T")
        : rawResult;
      const parsedTime = normalizedResult ? new Date(normalizedResult) : null;
      const timeLabel =
        parsedTime && !Number.isNaN(parsedTime.getTime())
          ? parsedTime.toLocaleString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              second: "2-digit",
            })
          : rawResult;

      return (
        <ToolCard
          icon="🕒"
          toolName="get_current_time"
          statusLabel={statusLabel}
          isRunning={false}
        >
          {timeLabel ? <div>{timeLabel} ({offsetLabel})</div> : null}
        </ToolCard>
      );
    },
  });

  return null;
}
