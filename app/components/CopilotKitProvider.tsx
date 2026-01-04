"use client";

import { CopilotKit, useCopilotContext } from "@copilotkit/react-core";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  STORAGE_KEYS,
  createThreadId,
  readStorageValue,
  writeStorageValue,
} from "../lib/copilotkit";

type CopilotSessionContextValue = {
  jwt: string;
  threadId: string;
  saveJwt: (jwt: string) => void;
  refreshThreadId: () => void;
};

const CopilotSessionContext = createContext<CopilotSessionContextValue | null>(
  null
);

type ThreadIdSetter = (threadId: string) => void;

export function CopilotKitProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [jwt, setJwt] = useState("");
  const [threadId, setThreadId] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const threadIdSetterRef = useRef<ThreadIdSetter | null>(null);

  useEffect(() => {
    setJwt(readStorageValue(STORAGE_KEYS.jwt));
    setThreadId(readStorageValue(STORAGE_KEYS.threadId));
    setIsHydrated(true);
  }, []);

  const saveJwt = useCallback((nextJwt: string) => {
    setJwt(nextJwt);
    writeStorageValue(STORAGE_KEYS.jwt, nextJwt);
  }, []);

  const persistThreadId = useCallback((nextThreadId: string, notifyRuntime = false) => {
    if (!nextThreadId) {
      return;
    }

    setThreadId(nextThreadId);
    writeStorageValue(STORAGE_KEYS.threadId, nextThreadId);
    if (notifyRuntime) {
      threadIdSetterRef.current?.(nextThreadId);
    }
  }, []);

  const registerThreadIdSetter = useCallback((setter: ThreadIdSetter) => {
    threadIdSetterRef.current = setter;
  }, []);

  const refreshThreadId = useCallback(() => {
    persistThreadId(createThreadId(), true);
  }, [persistThreadId]);

  const headers = useMemo(() => {
    const nextHeaders: Record<string, string> = {
      "x-user-id": "user_123",
      "x-account-id": "account_456",
    };

    if (jwt) {
      nextHeaders.Authorization = `Bearer ${jwt}`;
    }

    return nextHeaders;
  }, [jwt]);

  const contextValue = useMemo(
    () => ({
      jwt,
      threadId,
      saveJwt,
      refreshThreadId,
    }),
    [jwt, threadId, saveJwt, refreshThreadId]
  );

  return (
    <CopilotSessionContext.Provider value={contextValue}>
      <CopilotKit
        runtimeUrl="/api/copilotkit"
        agent="oh_my_agent"
        showDevConsole={true}
        headers={headers}
      >
        <CopilotThreadBridge
          storedThreadId={threadId}
          onThreadId={persistThreadId}
          registerThreadIdSetter={registerThreadIdSetter}
          isHydrated={isHydrated}
        />
        {children}
      </CopilotKit>
    </CopilotSessionContext.Provider>
  );
}

function CopilotThreadBridge({
  storedThreadId,
  onThreadId,
  registerThreadIdSetter,
  isHydrated,
}: {
  storedThreadId: string;
  onThreadId: (threadId: string) => void;
  registerThreadIdSetter: (setter: ThreadIdSetter) => void;
  isHydrated: boolean;
}) {
  const { threadId, setThreadId } = useCopilotContext();
  const hasSyncedRef = useRef(false);

  useEffect(() => {
    registerThreadIdSetter((nextThreadId) => setThreadId(nextThreadId));
  }, [registerThreadIdSetter, setThreadId]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (storedThreadId) {
      if (threadId !== storedThreadId) {
        setThreadId(storedThreadId);
        return;
      }
    }

    hasSyncedRef.current = true;
  }, [isHydrated, storedThreadId, threadId, setThreadId]);

  useEffect(() => {
    if (!isHydrated || !threadId || !hasSyncedRef.current) {
      return;
    }

    onThreadId(threadId);
  }, [isHydrated, threadId, onThreadId]);

  return null;
}

export function useCopilotSession() {
  const context = useContext(CopilotSessionContext);

  if (!context) {
    throw new Error("useCopilotSession must be used within CopilotKitProvider");
  }

  return context;
}
