const STORAGE_KEYS = {
  jwt: "copilotkit.jwt",
  threadId: "copilotkit.threadId",
};

function readStorageValue(key: string) {
  if (typeof localStorage === "undefined") {
    return "";
  }

  return localStorage.getItem(key) ?? "";
}

function writeStorageValue(key: string, value: string) {
  if (typeof localStorage === "undefined") {
    return;
  }

  if (value) {
    localStorage.setItem(key, value);
  } else {
    localStorage.removeItem(key);
  }
}

function createThreadId() {
  if (typeof crypto === "undefined" || !("randomUUID" in crypto)) {
    throw new Error("crypto.randomUUID is not available in this environment.");
  }

  return (crypto as Crypto).randomUUID();
}

export { STORAGE_KEYS, createThreadId, readStorageValue, writeStorageValue };
