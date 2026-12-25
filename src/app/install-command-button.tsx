"use client";

import { useState } from "react";

const installCommand = "npm i crayonic react";

export default function InstallCommandButton() {
  const [copied, setCopied] = useState(false);

  async function copyInstallCommand() {
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="install-button" type="button" onClick={copyInstallCommand}>
      <span className="terminal-prompt" aria-hidden="true">$</span>
      <code>{installCommand}</code>
      <span className="copy-label" aria-live="polite">{copied ? "Copied!" : "Copy"}</span>
    </button>
  );
}
