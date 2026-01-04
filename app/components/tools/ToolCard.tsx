"use client";

import type { CSSProperties, ReactNode } from "react";

const cardStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  padding: "14px 16px",
  borderRadius: "14px",
  border: "1px solid #e2e8f0",
  background: "#ffffff",
  boxShadow: "0 8px 20px rgba(15, 23, 42, 0.08)",
  color: "#0f172a",
  fontSize: "0.92rem",
  lineHeight: 1.4,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const labelStyle: CSSProperties = {
  fontSize: "0.7rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#64748b",
  fontWeight: 600,
};

const nameStyle: CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 600,
  color: "#0f172a",
};

type ToolCardProps = {
  icon: ReactNode;
  iconStyle?: CSSProperties;
  toolName: string;
  statusLabel: string;
  isRunning: boolean;
  children: ReactNode;
};

export function ToolCard({
  icon,
  iconStyle,
  toolName,
  statusLabel,
  isRunning,
  children,
}: ToolCardProps) {
  const statusStyle: CSSProperties = {
    marginLeft: "auto",
    padding: "4px 10px",
    borderRadius: "999px",
    background: isRunning ? "#e0f2fe" : "#dcfce7",
    color: isRunning ? "#0369a1" : "#166534",
    fontSize: "0.7rem",
    fontWeight: 600,
  };
  const fallbackIconStyle: CSSProperties = {
    width: "30px",
    height: "30px",
    borderRadius: "999px",
    background: "#e0f2fe",
    color: "#0369a1",
    display: "grid",
    placeItems: "center",
    fontSize: "0.95rem",
    fontWeight: 700,
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <div style={{ ...fallbackIconStyle, ...iconStyle }}>{icon}</div>
        <div>
          <div style={labelStyle}>Tool call</div>
          <div style={nameStyle}>{toolName}</div>
        </div>
        <div style={statusStyle}>{statusLabel}</div>
      </div>
      {children}
    </div>
  );
}
