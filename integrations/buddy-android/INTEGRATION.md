# Buddy Android integration notes

Target project: https://github.com/ghorbelhamdi/buddy-android

This is the actual Buddy Android application, not the unrelated Coding Buddy web service. Buddy runs its own MCP server on the Android device at `http://127.0.0.1:8765/mcp`. Its documented `mcp-bridge` package exposes the phone tools over stdio to compatible MCP clients.

## Supported connection patterns

- On the Android device (for example, Termux): use the documented local MCP endpoint and token from Buddy Settings.
- From a computer: enable Buddy's **Phone tools on Tailscale** setting, use the phone's Tailscale address with `buddy-phone-bridge`, and approve the pairing request on the phone.
- Never expose the MCP endpoint to the public internet. Never paste the Buddy token into chat or commit it to source control.

## Security boundaries

Buddy's AccessibilityService can read and operate the screen. Keep its own guard and approval cards enabled. Do not bypass PAUSED/BLOCKED responses or user denials. Do not automate passwords, one-time codes, payments, purchases, sending, deletion, permission grants or installs without explicit user approval.

ChatGPT's hosted plugin runtime cannot directly reach a phone's `127.0.0.1` endpoint. A private ChatGPT skill can document setup and safety, but it is not itself a live device tunnel. Use Buddy's documented MCP bridge with a supported local/remote MCP client.

## Observer and worker integration

Keep the OLPIRT/Gate C observer independent from Buddy's core app. Normalize observed stream metadata locally; do not alter Buddy's MCP schema or inject unsupported fields. Use bounded worker classes for observation, integrity checks, evolving-language validation and complex-amplitude simulation. Every job must have a task ID, profile revision, language revision, resource budget, cancellation signal and auditable result. Workers may propose changes; they must not bypass Buddy's approvals, modify protected branches, or deploy without approval.

## Device verification checklist

Record each item as PASS, FAIL or NOT CHECKED:
- Installed app package and version match a trusted Buddy release.
- Signing certificate continuity is verified before updating an existing install.
- Accessibility permission is explicitly enabled by the device owner.
- Buddy MCP endpoint responds locally.
- Pairing list contains only devices the owner recognizes.
- Harmless read-only `read_screen` succeeds.
- Risky actions still pause for explicit approval.
- Tailscale access, if used, is restricted to the owner's tailnet and approved devices.
- Battery restrictions and restart behavior are checked on the actual handset.

Hosted CI success is not evidence that these device-side checks passed.
