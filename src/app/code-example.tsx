"use client";

import { useState } from "react";

const exampleCode = `import { ClockIcon, CodeIcon, VerifiedIcon } from "crayonic";

export function Example() {
  return (
    <div>
      <ClockIcon size={32} />
      <CodeIcon size={32} className="toolbar-icon" />
      <VerifiedIcon size={32} aria-label="Verified account" />
    </div>
  );
}`;

export default function CodeExample() {
  const [copied, setCopied] = useState(false);

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(exampleCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="code-panel">
      <div className="code-panel-toolbar">
        <span className="code-tab" aria-current="page">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="1.8" fill="#61dafb" />
            <ellipse cx="12" cy="12" rx="10" ry="3.8" />
            <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(120 12 12)" />
          </svg>
          React
        </span>
        <button
          className="code-copy-button"
          type="button"
          onClick={copyExample}
          aria-label={copied ? "Code copied" : "Copy code example"}
          title={copied ? "Copied!" : "Copy code"}
        >
          {copied ? (
            <span className="code-copied">Copied!</span>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="8" width="12" height="13" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
            </svg>
          )}
        </button>
      </div>
      <pre className="code-example"><code>{exampleCode}</code></pre>
    </div>
  );
}
