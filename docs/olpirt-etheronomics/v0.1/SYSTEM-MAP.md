# OLPIRT Etheronomics v0.1 — Visual System Map

```mermaid
flowchart TB
    USER["User / Device Owner"] --> UI["SANCTUARY UI"]
    UI --> AUTH["AUTHORITY\nConsent + scoped capabilities"]
    AUTH --> CORE["OLPIRT Control Plane"]
    CORE --> V["VORTEX\nDetect · Triage · Contain · Recover"]
    CORE --> ERIA["ERIA\nBounded orchestration"]
    CORE --> STRIDE["STRIDE\nBudgets · Scheduling · Isolation"]
    ESS["ESSENCE\nSignatures · Provenance · Integrity"] --- CORE
    GEN["GENESIS\nBuild + device identity"] --- ESS
    V --> WEB["Browser / Web Adapter"]
    V --> GW["Internet Service Gateway"]
    V --> AND["Android App / Optional VPN"]
    WEB --> EXT["Browser permission boundary"]
    GW --> SVC["Authorized owned services"]
    AND --> OS["Android app sandbox"]
    ERIA --> G["Ɣơ Compatibility Lab"]
    ERIA --> P["PANTHEON Metadata Catalog"]
    CORE --> ASC["ASCENSION\nSigned updates · Rollback"]
    ASC --> ESS
    LOG["Privacy-minimized audit ledger"] --- AUTH
    LOG --- V
    LOG --- GW
```

## Trust boundaries

1. User/device boundary: explicit enablement and visible controls.
2. Browser boundary: extension permissions; no hidden page scraping.
3. Internet boundary: authenticated service identity and TLS.
4. Android boundary: app sandbox and documented user-consent APIs.
5. Control-plane boundary: scoped capabilities, signed policies, and auditable decisions.

## Data flow

`Request → Identify → Validate origin/integrity/authority → Apply policy → Allow / limit / isolate → Audit → Verify → Recover or release`

A denied or uncertain request does not authorize destructive action. A gateway can protect only the endpoints and traffic within its explicitly configured scope.
