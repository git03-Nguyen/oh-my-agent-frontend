"use client";

import { useEffect, useState } from "react";
import ChatbotPopup from "./components/ChatbotPopup";
import { useCopilotSession } from "./components/CopilotKitProvider";

export default function CopilotKitPage() {
  const { jwt, saveJwt, refreshThreadId } = useCopilotSession();
  const [draftJwt, setDraftJwt] = useState(jwt);
  const primaryButtonStyle = {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #111827",
    backgroundColor: "#111827",
    color: "#ffffff",
    cursor: "pointer",
  } as const;
  const secondaryButtonStyle = {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #9ca3af",
    backgroundColor: "#ffffff",
    color: "#111827",
    cursor: "pointer",
  } as const;

  useEffect(() => {
    setDraftJwt(jwt);
  }, [jwt]);

  return (
    <main
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <section
        style={{
          maxWidth: "520px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span>JWT (demo)</span>
          <input
            type="text"
            value={draftJwt}
            onChange={(event) => setDraftJwt(event.target.value)}
            placeholder="Paste a JWT for demo requests"
            style={{
              padding: "8px 10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
            }}
          />
        </label>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => saveJwt(draftJwt.trim())}
            style={primaryButtonStyle}
          >
            Save JWT
          </button>
          <button
            type="button"
            onClick={refreshThreadId}
            style={secondaryButtonStyle}
          >
            Refresh threadId
          </button>
        </div>
      </section>
      <ChatbotPopup />
    </main>
  );
}
