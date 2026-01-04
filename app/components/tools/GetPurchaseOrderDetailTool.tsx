"use client";

import { useRenderToolCall } from "@copilotkit/react-core";
import type { CSSProperties } from "react";
import { ToolCard } from "./ToolCard";

type PurchaseOrderItem = {
  itemNo?: number;
  partNumber?: string;
  description?: string;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
  totalPrice?: number;
  currency?: string;
  deliveryDate?: string;
};

type PurchaseOrder = {
  poNumber?: string;
  status?: string;
  createdDate?: string;
  approvedDate?: string;
  vendor?: {
    id?: string;
    name?: string;
    address?: string;
    contact?: {
      name?: string;
      email?: string;
      phone?: string;
    };
  };
  items?: PurchaseOrderItem[];
  totals?: {
    subtotal?: number;
    tax?: number;
    total?: number;
    currency?: string;
  };
  paymentTerms?: string;
  deliveryAddress?: {
    name?: string;
    address?: string;
    contact?: string;
    phone?: string;
  };
  notes?: string;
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
  minWidth: "100px",
};

const detailValueStyle: CSSProperties = {
  color: "#0f172a",
  fontSize: "0.86rem",
};

const itemRowStyle: CSSProperties = {
  display: "grid",
  gap: "4px",
  padding: "8px 10px",
  borderRadius: "8px",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
};

const itemTitleStyle: CSSProperties = {
  fontWeight: 600,
  fontSize: "0.9rem",
  color: "#0f172a",
};

const itemMetaStyle: CSSProperties = {
  color: "#475569",
  fontSize: "0.82rem",
};

const summaryStyle: CSSProperties = {
  cursor: "pointer",
  fontSize: "0.82rem",
  fontWeight: 600,
  color: "#0f172a",
  marginBottom: "8px",
};

function parsePurchaseOrder(result: unknown) {
  if (!result) {
    return null;
  }

  if (typeof result === "string") {
    try {
      return JSON.parse(result) as PurchaseOrder;
    } catch {
      return null;
    }
  }

  if (typeof result === "object") {
    return result as PurchaseOrder;
  }

  return null;
}

function formatMoney(value?: number, currency?: string) {
  if (typeof value !== "number") {
    return "";
  }

  if (!currency) {
    return value.toLocaleString();
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toLocaleString()} ${currency}`;
  }
}

function formatDate(value?: string) {
  if (!value) {
    return "";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function truncateText(value: string, limit: number) {
  if (value.length <= limit) {
    return value;
  }

  return `${value.slice(0, Math.max(0, limit - 1))}...`;
}

function getStatusBadgeStyle(status: string) {
  const normalized = status.toUpperCase();
  if (normalized === "APPROVED") {
    return { background: "#dcfce7", color: "#166534" };
  }
  if (normalized === "REJECTED") {
    return { background: "#fee2e2", color: "#b91c1c" };
  }
  if (normalized === "PENDING") {
    return { background: "#fef9c3", color: "#a16207" };
  }
  return { background: "#e2e8f0", color: "#475569" };
}

export function GetPurchaseOrderDetailTool() {
  useRenderToolCall({
    name: "API_GET_PO_DETAIL",
    description: "Retrieves purchase order details by PO number",
    parameters: [
      {
        name: "poNumber",
        type: "string",
        description: "Purchase order number to retrieve",
        required: true,
      },
    ],
    render: ({ status, args, result }) => {
      const isRunning = status === "inProgress";
      const statusLabel = isRunning ? "Running" : "Complete";
      const parsedResult = parsePurchaseOrder(result);
      const poNumber =
        parsedResult?.poNumber ||
        (typeof args?.poNumber === "string" ? args.poNumber : "Unknown");

      if (isRunning) {
        return (
          <ToolCard
            icon="PO"
            toolName="API_GET_PO_DETAIL"
            statusLabel={statusLabel}
            isRunning={true}
            iconStyle={{ background: "#fef3c7", color: "#92400e" }}
          >
            <div>Fetching purchase order details for {poNumber}...</div>
          </ToolCard>
        );
      }

      if (!parsedResult) {
        return (
          <ToolCard
            icon="PO"
            toolName="API_GET_PO_DETAIL"
            statusLabel={statusLabel}
            isRunning={false}
            iconStyle={{ background: "#fef3c7", color: "#92400e" }}
          >
            <div>No purchase order details were returned.</div>
          </ToolCard>
        );
      }

      const currency =
        parsedResult.totals?.currency || parsedResult.items?.[0]?.currency;
      const totalLabel = formatMoney(parsedResult.totals?.total, currency);
      const vendorName = parsedResult.vendor?.name || "Unknown vendor";
      const statusValue = parsedResult.status || "Unknown";
      const statusBadge = getStatusBadgeStyle(statusValue);
      const items = parsedResult.items ?? [];
      const previewItems = items.slice(0, 3);

      return (
        <ToolCard
          icon="PO"
          toolName="API_GET_PO_DETAIL"
          statusLabel={statusLabel}
          isRunning={false}
          iconStyle={{ background: "#fef3c7", color: "#92400e" }}
        >
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>PO</span>
            <span style={summaryValueStyle}>{poNumber}</span>
            <span
              style={{
                ...statusBadge,
                padding: "3px 10px",
                borderRadius: "999px",
                fontSize: "0.72rem",
                fontWeight: 600,
              }}
            >
              {statusValue}
            </span>
          </div>
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>Vendor</span>
            <span style={mutedTextStyle}>{truncateText(vendorName, 38)}</span>
          </div>
          <div style={summaryRowStyle}>
            <span style={summaryLabelStyle}>Total</span>
            <span style={summaryValueStyle}>
              {totalLabel || "Not available"}
            </span>
            <span style={mutedTextStyle}>{items.length} items</span>
          </div>

          <details style={detailsStyle}>
            <summary style={summaryStyle}>Details</summary>
            <div style={detailGridStyle}>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Created</span>
                <span style={detailValueStyle}>
                  {formatDate(parsedResult.createdDate) || "Unknown"}
                </span>
                <span style={detailLabelStyle}>Approved</span>
                <span style={detailValueStyle}>
                  {formatDate(parsedResult.approvedDate) || "Pending"}
                </span>
              </div>
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Vendor</span>
                <span style={detailValueStyle}>{vendorName}</span>
              </div>
              {parsedResult.vendor?.contact?.name ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Contact</span>
                  <span style={detailValueStyle}>
                    {parsedResult.vendor.contact.name}
                  </span>
                  {parsedResult.vendor.contact.email ? (
                    <span style={detailValueStyle}>
                      {parsedResult.vendor.contact.email}
                    </span>
                  ) : null}
                </div>
              ) : null}
              {parsedResult.deliveryAddress?.address ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Delivery</span>
                  <span style={detailValueStyle}>
                    {parsedResult.deliveryAddress.name
                      ? `${parsedResult.deliveryAddress.name} - `
                      : ""}
                    {parsedResult.deliveryAddress.address}
                  </span>
                </div>
              ) : null}
              <div style={detailRowStyle}>
                <span style={detailLabelStyle}>Terms</span>
                <span style={detailValueStyle}>
                  {parsedResult.paymentTerms || "Not specified"}
                </span>
              </div>
              <div style={detailGridStyle}>
                {previewItems.map((item) => {
                  const itemTotal =
                    item.totalPrice ??
                    (typeof item.unitPrice === "number" &&
                    typeof item.quantity === "number"
                      ? item.unitPrice * item.quantity
                      : undefined);
                  const itemTotalLabel = formatMoney(itemTotal, item.currency);
                  const itemTitle =
                    item.description || item.partNumber || "Item";
                  const itemMetaParts = [
                    typeof item.quantity === "number" && item.unit
                      ? `${item.quantity} ${item.unit}`
                      : "",
                    itemTotalLabel,
                    item.deliveryDate
                      ? `Delivery ${formatDate(item.deliveryDate)}`
                      : "",
                  ].filter(Boolean);

                  return (
                    <div
                      key={`${item.itemNo ?? "item"}-${item.partNumber ?? itemTitle}`}
                      style={itemRowStyle}
                    >
                      <div style={itemTitleStyle}>
                        {item.itemNo ? `${item.itemNo}. ` : ""}
                        {itemTitle}
                      </div>
                      <div style={itemMetaStyle}>{itemMetaParts.join(" | ")}</div>
                    </div>
                  );
                })}
                {items.length > previewItems.length ? (
                  <div style={mutedTextStyle}>
                    +{items.length - previewItems.length} more items
                  </div>
                ) : null}
              </div>
              {parsedResult.totals?.total !== undefined ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Subtotal</span>
                  <span style={detailValueStyle}>
                    {formatMoney(parsedResult.totals.subtotal, currency) ||
                      "Not available"}
                  </span>
                  <span style={detailLabelStyle}>Tax</span>
                  <span style={detailValueStyle}>
                    {formatMoney(parsedResult.totals.tax, currency) ||
                      "Not available"}
                  </span>
                  <span style={detailLabelStyle}>Total</span>
                  <span style={detailValueStyle}>
                    {formatMoney(parsedResult.totals.total, currency) ||
                      "Not available"}
                  </span>
                </div>
              ) : null}
              {parsedResult.notes ? (
                <div style={detailRowStyle}>
                  <span style={detailLabelStyle}>Notes</span>
                  <span style={detailValueStyle}>{parsedResult.notes}</span>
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
