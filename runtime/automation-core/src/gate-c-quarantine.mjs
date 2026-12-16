/**
 * Global, fail-closed quarantine for Genesis38 Gate C and all dependent
 * network-facing routes. Historical source and tests remain preserved.
 * Reopening requires a separately reviewed source change; no environment
 * variable, request header, token, or runtime handshake can override this.
 */
export const GATE_C_QUARANTINE = Object.freeze({
  policyId: 'GATE-C-QUARANTINE-2026-12-16',
  frozen: true,
  effectiveAt: '2026-12-16',
  mode: 'DENY_ALL_NETWORK_OPERATIONS',
  blockedSurfaces: Object.freeze([
    'automation-core-http',
    'job-registration',
    'event-ingress',
    'scheduler-dispatch',
    'execution-drain',
    'gateway-ingress-egress',
    'particle-runtime-integration',
    'cross-track-adapters',
    'all-handshake-routes'
  ]),
  preserve: Object.freeze([
    'git-history',
    'source-snapshots',
    'ledgers',
    'test-fixtures',
    'audit-records'
  ])
});

export function assertGateCOperational(surface = 'unspecified') {
  const error = new Error(
    'Gate C is quarantined by ' + GATE_C_QUARANTINE.policyId +
    '; ' + surface + ' is disabled.'
  );
  error.code = 'GATE_C_QUARANTINED';
  error.policyId = GATE_C_QUARANTINE.policyId;
  throw error;
}
