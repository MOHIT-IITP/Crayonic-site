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
    <div className="install-panel">
      <div className="install-toolbar">
        <span className="install-tab is-active">npm</span>
        <button className={`install-copy${copied ? " is-copied" : ""}`} type="button" onClick={copyInstallCommand} aria-label={copied ? "Command copied" : "Copy install command"} title={copied ? "Copied!" : "Copy command"}>
          {copied ? (
            <span className="install-copied">Copied!</span>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="8" width="12" height="13" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
            </svg>
          )}
        </button>
      </div>
      <div className="install-command" aria-live="polite" aria-atomic="true">
        <span className="terminal-prompt" aria-hidden="true">$</span>
        <code>{installCommand}</code>
      </div>
    </div>
  );
}
