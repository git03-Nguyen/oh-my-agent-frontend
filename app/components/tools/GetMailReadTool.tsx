"use client";

import { useRenderToolCall } from "@copilotkit/react-core";
import type { CSSProperties } from "react";
import { ToolCard } from "./ToolCard";

type MailParticipant = {
  name?: string;
  email?: string;
};

type MailAttachment = {
  filename?: string;
  size?: string;
  mimeType?: string;
  url?: string;
};

type MailMessage = {
  id?: string;
  from?: MailParticipant;
  to?: MailParticipant[];
  cc?: MailParticipant[];
  subject?: string;
  date?: string;
  body?: string;
  attachments?: MailAttachment[];
};

const summaryRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  alignItems: "center",
};

const summaryLabelStyle: CSSProperties = {
  fontSize: "0.72rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#64748b",
  fontWeight: 600,
};

const summaryValueStyle: CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 600,
  color: "#0f172a",
};

const mutedTextStyle: CSSProperties = {
  color: "#475569",
  fontSize: "0.85rem",
};

const detailsStyle: CSSProperties = {
  padding: "8px 10px",
  borderRadius: "10px",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
};

const summaryStyle: CSSProperties = {
  cursor: "pointer",
  fontSize: "0.82rem",
  fontWeight: 600,
  color: "#0f172a",
  marginBottom: "8px",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
};

const detailRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "6px 12px",
  alignItems: "baseline",
};

const detailLabelStyle: CSSProperties = {
  fontSize: "0.72rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#94a3b8",
  fontWeight: 600,
  minWidth: "80px",
};

const detailValueStyle: CSSProperties = {
  color: "#0f172a",
  fontSize: "0.86rem",
};

const bodyStyle: CSSProperties = {
  whiteSpace: "pre-wrap",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  padding: "8px 10px",
  fontSize: "0.85rem",
  color: "#0f172a",
};

function parseMailMessage(result: unknown) {
  if (!result) {
    return null;
  }

  if (typeof result === "string") {
    try {
      return JSON.parse(result) as MailMessage;
    } catch {
      return null;
    }
  }

  if (typeof result === "object") {
    return result as MailMessage;
  }

  return null;
}

function formatDateTime(value?: string) {
  if (!value) {
    return "";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatParticipant(participant?: MailParticipant) {
  if (!participant) {
    return "Unknown sender";
  }

  if (participant.name && participant.email) {
    return `${participant.name} <${participant.email}>`;
  }

  return participant.name || participant.email || "Unknown sender";
}

function formatParticipantList(list?: MailParticipant[]) {
  if (!list || list.length === 0) {
    return "";
  }

  return list
    .map((entry) => formatParticipant(entry))
    .filter(Boolean)
    .join(", ");
}

function summarizeBody(body?: string) {
  if (!body) {
    return "";
  }

  const flattened = body.replace(/\s+/g, " ").trim();
  if (flattened.length <= 140) {
    return flattened;
  }

  return `${flattened.slice(0, 139)}...`;
}

export function GetMailReadTool() {
  useRenderToolCall({
    name: "API_GET_MAIL_READ",
    description: "Reads email content from a mailbox",
    parameters: [
      {
        name: "mailId",
        type: "string",
        description: "Mail identifier to read (e.g. latest)",
        required: true,
      },
      {
        name: "folder",
        type: "string",
        description: "Mailbox folder name",
        required: false,
      },
      {
        name: "limit",
        type: "number",
        description: "Number of messages to read",
        required: false,
      },
    ],
    render: ({ status, args, result }) => {
      const isRunning = status === "inProgress";
      const statusLabel = isRunning ? "Running" : "Complete";
      const parsedResult = parseMailMessage(result);
      const mailId =
        parsedResult?.id ||
        (typeof args?.mailId === "string" ? args.mailId : "latest");

      if (isRunning) {
        return (
          <ToolCard
            icon="✉️"
            toolName="API_GET_MAIL_READ"
            statusLabel={statusLabel}
            isRunning={true}
            iconStyle={{ background: "#ede9fe", color: "#6d28d9" }}
          >
            <div>Reading email {mailId}...</div>
          </ToolCard>
        );
      }

      if (!parsedResult) {
        return (
          <ToolCard
            icon="✉️"
            toolName="API_GET_MAIL_READ"
            statusLabel={statusLabel}
            isRunning={false}
            iconStyle={{ background: "#ede9fe", color: "#6d28d9" }}
          >
            <div>No email details were returned.</div>
          </ToolCard>
        );
      }

      const subject = parsedResult.subject || "Untitled email";
      const fromLabel = formatParticipant(parsedResult.from);
      const toLabel = formatParticipantList(parsedResult.to);
      const ccLabel = formatParticipantList(parsedResult.cc);
      const dateLabel = formatDateTime(parsedResult.date);
      const bodySummary = summarizeBody(parsedResult.body);
      const attachments = parsedResult.attachments ?? [];

      return (
        <ToolCard
          icon="✉️"
          toolName="API_GET_MAIL_READ"
          statusLabel={statusLabel}
          isRunning={false}
          iconStyle={{ background: "#ede9fe", color: "#6d28d9" }}
        >
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>Subject</span>
            <span style={summaryValueStyle}>{subject}</span>
          </div>
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>From</span>
            <span style={mutedTextStyle}>{fromLabel}</span>
          </div>
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>Date</span>
            <span style={mutedTextStyle}>{dateLabel || "Unknown date"}</span>
            <span style={summaryLabelStyle}>Attachments</span>
            <span style={mutedTextStyle}>{attachments.length}</span>
          </div>
          {bodySummary ? <div style={mutedTextStyle}>{bodySummary}</div> : null}

          <details style={detailsStyle}>
            <summary style={summaryStyle}>Email details</summary>
            <div style={detailGridStyle}>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>From</span>
                <span style={detailValueStyle}>{fromLabel}</span>
              </div>
              {toLabel ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>To</span>
                  <span style={detailValueStyle}>{toLabel}</span>
                </div>
              ) : null}
              {ccLabel ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Cc</span>
                  <span style={detailValueStyle}>{ccLabel}</span>
                </div>
              ) : null}
              {dateLabel ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Date</span>
                  <span style={detailValueStyle}>{dateLabel}</span>
                </div>
              ) : null}
              {parsedResult.body ? (
                <div style={detailGridStyle}>
                  <span style={detailLabelStyle}>Body</span>
                  <div style={bodyStyle}>{parsedResult.body}</div>
                </div>
              ) : null}
              {attachments.length > 0 ? (
                <div style={detailGridStyle}>
                  <span style={detailLabelStyle}>Attachments</span>
                  {attachments.map((attachment) => (
                    <div
                      key={`${attachment.filename ?? "attachment"}-${attachment.url ?? ""}`}
                      style={detailRowStyle}
                    >
                      <span style={detailValueStyle}>
                        {attachment.filename || "Attachment"}
                      </span>
                      {attachment.size ? (
                        <span style={mutedTextStyle}>{attachment.size}</span>
                      ) : null}
                      {attachment.mimeType ? (
                        <span style={mutedTextStyle}>{attachment.mimeType}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </details>
        </ToolCard>
      );
    },
  });

  return null;
}
