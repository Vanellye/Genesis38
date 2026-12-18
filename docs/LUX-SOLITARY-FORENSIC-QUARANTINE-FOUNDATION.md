# LUX SOLITARY — Forensic Quarantine Foundation

Status: design baseline; implementation and incident findings are not yet verified.

## Purpose

Provide an independently bounded, auditable forensic workflow for investigating suspected data exposure or unauthorized system activity. Preserve evidence, determine what can be established about the incident, and develop a clean working copy without disrupting legitimate users.

This document does not assert that a breach occurred. No actor, purpose, originating computer, or physical location is established without corroborating evidence.

## Scope

Initial platform scope: Web, browser, internet-facing integrations, and Android. PC and iOS are deferred.

PONS is excluded from this architecture. Do not add hidden administrative access, covert collection, or privileged bypasses.

## Non-negotiable invariants

1. Preserve source evidence read-only; never overwrite originals.
2. Record provenance, acquisition time, source, operator, and SHA-256 digest for every evidence object.
3. Keep quarantine storage and analysis workloads separate from production services.
4. Do not execute suspicious artifacts in the evidence vault. Use disposable, network-restricted analysis environments.
5. Decrypt only data the owner is authorized to access and only with legitimately available keys. Preserve ciphertext and record every transformation.
6. Observe only authorized accounts, devices, services, and network segments. Minimize collection of unrelated user data.
7. Do not block ordinary users or conceal records. Apply narrowly scoped containment only when supported by evidence and necessary to prevent ongoing harm; log the reason, scope, approver, start, and rollback.
8. Attribute actions to authenticated identities and preserve a tamper-evident audit trail.
9. Treat IP addresses and network identifiers as leads, not proof of a physical computer or person's identity.
10. Make all remediation reversible and test it against a separate working copy before production adoption.

## Components

### 1. Evidence intake
- Import user-authorized device, application, router, DNS, firewall, identity-provider, and repository records.
- Preserve original bytes and metadata.
- Compute SHA-256 hashes and maintain a manifest.
- Record missing sources and collection limitations explicitly.

### 2. Solitary quarantine
- Separate evidence vault with read-only originals.
- Disposable analysis copy with restricted network access.
- No automatic sync, execution, or outbound communication from the vault.
- Explicit, logged export path for approved findings.

### 3. Decryption and file analysis
- Identify file/container formats before attempting decryption.
- Use owner-provided or otherwise authorized keys.
- Never brute-force accounts, bypass access controls, or attempt to decrypt third-party data.
- Store decrypted outputs as new evidence objects linked to their source hashes.

### 4. Incident reconstruction
- Normalize timestamps while retaining original timezone and raw values.
- Correlate authentication events, process/service logs, DNS, connection metadata, file changes, and repository history.
- Distinguish observed facts, plausible hypotheses, and unknowns.
- Assign confidence and evidence references to each finding.

### 5. Origin assessment
- Correlate DHCP leases, router logs, NAT records, endpoint identifiers, authentication records, and provider-side logs where available.
- Report the strongest supported attribution level: account, service, device identifier, network endpoint, or confirmed physical host.
- Do not infer a computer's physical location from an IP address alone.

### 6. Clean working copy
- Reconstruct authorized code/configuration into a separate branch or disposable workspace.
- Compare source and working-copy hashes and behavior.
- Run static checks and synthetic tests for benign traffic, suspicious activity, false positives, quarantine, recovery, and audit completeness.
- Do not merge, deploy, rotate production credentials, or alter live services as part of this foundation commit.

### 7. Transparent observer
- Read-only by default.
- Show collection scope, data source, timestamps, errors, retention, and access history.
- Google integrations receive priority only where explicitly authorized; extend to other network sources through separately authorized connectors.
- Never expose secrets, private content, or another user's data in a public transparency view.

## Incident report format

For each suspected event, record:
- Incident ID and status (unverified / suspected / substantiated / closed)
- Evidence references and hashes
- Observed timeline with timezone
- Affected accounts, devices, services, and data classes
- Confirmed facts, hypotheses, and unknowns
- Origin attribution level and confidence
- Containment action, rationale, scope, approver, and rollback
- Decryption method and key authorization basis, if applicable
- Remediation and verification results

## Initial acceptance tests

- Original evidence hashes remain unchanged after analysis.
- Every derived artifact links to its source evidence.
- Quarantine cannot initiate network connections by default.
- No suspicious artifact executes during intake.
- Unauthorized decryption and access attempts are rejected and logged.
- A benign user session continues unaffected during synthetic incident tests.
- False positives can be reviewed and cleared with an auditable reason.
- Every observer read and every export is attributable.
- No incident claim is marked confirmed without supporting evidence.
- Recovery restores the prior known-good state without deleting evidence.

## Current evidence baseline

The available conversation history mentions a Samsung Galaxy Z Fold 7, Termux/Debian services, a SamsungCompanion service previously reported on port 8876, and prior access limitations for network-interface diagnostics. These are investigation leads only. Their current state, logs, and relationship to any incident must be collected and verified before conclusions are drawn.

## Next implementation gate

Before runtime code is added, inventory the target branch, existing security contracts, logging and storage abstractions, test harness, and current Android/Web boundaries. Then implement the evidence manifest and read-only intake first. No production deployment or network-wide enforcement is authorized by this design document.
