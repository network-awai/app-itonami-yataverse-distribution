// Thin TypeScript host adapter for the Amu compiled evidence core.
// JSON shape projection and external crypto/storage APIs stay at this boundary;
// admission, bounds, work contracts, verification gating, and replay decisions
// are owned by the Kotoba module.

export interface EvidenceCore {
  readonly "did-valid?": (did: string) => boolean;
  readonly "bounded-nonblank?": (value: string, maxLength: number) => boolean;
  readonly "receipt-shape-valid?": (...values: readonly (string | number | boolean)[]) => boolean;
  readonly "signing-message": (eventId: string) => string;
  readonly "verification-complete?": (
    digestValid: boolean,
    providerSignatureValid: boolean,
    witnessesSignaturesValid: boolean,
    policyValid: boolean,
    evidenceValid: boolean,
  ) => boolean;
  readonly "admission-code": (
    eventExists: boolean,
    canonicalMatches: boolean,
    nonceExists: boolean,
  ) => number;
}

export interface SignerSignature {
  readonly did: string;
  readonly signature: string;
}

export interface EvidenceVerifiers {
  readonly canonicalize: (body: Record<string, unknown>) => Promise<string> | string;
  readonly digestValid: (canonical: string, eventId: string) => Promise<boolean> | boolean;
  readonly signatureValid: (message: string, signer: SignerSignature) => Promise<boolean> | boolean;
  readonly policyValid: (receipt: Record<string, unknown>) => Promise<boolean> | boolean;
  readonly evidenceValid: (receipt: Record<string, unknown>) => Promise<boolean> | boolean;
}

export interface EvidenceLedger {
  readonly events: Map<string, string>;
  readonly nonces: Map<string, string>;
}

export interface AdmissionResult {
  readonly ledger: EvidenceLedger;
  readonly status: "accepted" | "duplicate";
  readonly eventId: string;
  readonly economicActions: readonly never[];
}

const RECEIPT_FIELDS = new Set([
  "schema",
  "event-id",
  "order-id",
  "provider-did",
  "work-kind",
  "service-category",
  "policy-version",
  "measure",
  "evidence-cids",
  "signatures",
  "nonce",
]);
const MEASURE_FIELDS = new Set(["kind", "value"]);
const SIGNATURES_FIELDS = new Set(["provider", "witnesses"]);
const SIGNER_FIELDS = new Set(["did", "signature"]);
const ECONOMIC_FIELDS = new Set([
  "token",
  "token-symbol",
  "amount",
  "currency",
  "chain",
  "epoch",
  "root",
  "payee",
  "recipient",
  "payout",
  "settlement",
  "conversion",
  "exchange-rate",
]);
const PRIVATE_FIELDS = new Set([
  "prompt",
  "customer-payload",
  "request-body",
  "personal-data",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
  );
}

function hasExactFields(value: unknown, expected: ReadonlySet<string>): value is Record<string, unknown> {
  return (
    isRecord(value) &&
    Object.keys(value).length === expected.size &&
    Object.keys(value).every((key) => expected.has(key))
  );
}

function forbiddenKeysAbsent(value: unknown, forbiddenKeys: ReadonlySet<string>): boolean {
  const seen = new WeakSet<object>();
  let nodes = 0;
  function visit(item: unknown, depth: number): boolean {
    if (depth > 8 || ++nodes > 4096) return false;
    if (Array.isArray(item)) return item.every((child) => visit(child, depth + 1));
    if (item === null || typeof item !== "object") return true;
    if (!isRecord(item)) return false;
    if (seen.has(item)) return false;
    seen.add(item);
    const entries = Object.entries(item);
    if (entries.length > 64) return false;
    return entries.every(([key, child]) => !forbiddenKeys.has(key) && visit(child, depth + 1));
  }
  return visit(value, 0);
}

function normalizedString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function projectReceipt(core: EvidenceCore, receipt: unknown) {
  const object: Record<string, unknown> = isRecord(receipt) ? receipt : Object.create(null);
  const measure = object.measure;
  const signatures = object.signatures;
  const provider = isRecord(signatures) ? signatures.provider : undefined;
  const witnesses = isRecord(signatures) ? signatures.witnesses : undefined;
  const cids = object["evidence-cids"];
  const providerDid = normalizedString(object["provider-did"]);
  const signerShape = isRecord(provider) && hasExactFields(provider, SIGNER_FIELDS);
  const witnessListShape = Array.isArray(witnesses) && witnesses.length <= 32;
  const witnessIds = witnessListShape
    ? witnesses.map((witness) => (isRecord(witness) ? witness.did : undefined))
    : [];
  const witnessShapesValid =
    witnessListShape &&
    witnesses.every(
      (witness) =>
        isRecord(witness) &&
        hasExactFields(witness, SIGNER_FIELDS) &&
        typeof witness.did === "string" &&
        typeof witness.signature === "string" &&
        core["did-valid?"](witness.did) &&
        core["bounded-nonblank?"](witness.signature, 4096) &&
        witness.did !== providerDid,
    ) &&
    new Set(witnessIds).size === witnessIds.length;
  const evidenceShapeValid =
    Array.isArray(cids) &&
    cids.length <= 64 &&
    cids.every((cid) => typeof cid === "string" && core["bounded-nonblank?"](cid, 512));

  const values: readonly (string | number | boolean)[] = [
    normalizedString(object.schema),
    normalizedString(object["event-id"]),
    normalizedString(object["order-id"]),
    providerDid,
    normalizedString(object["work-kind"]),
    normalizedString(object["service-category"]),
    normalizedString(object["policy-version"]),
    normalizedString(isRecord(measure) ? measure.kind : undefined),
    normalizedString(isRecord(measure) ? measure.value : undefined),
    normalizedString(object.nonce),
    normalizedString(isRecord(provider) ? provider.did : undefined),
    normalizedString(isRecord(provider) ? provider.signature : undefined),
    witnessListShape ? witnesses.length : 0,
    evidenceShapeValid ? cids.length : 0,
    isRecord(receipt) && Object.keys(receipt).every((key) => RECEIPT_FIELDS.has(key)),
    hasExactFields(measure, MEASURE_FIELDS) &&
      typeof measure.kind === "string" &&
      typeof measure.value === "string",
    hasExactFields(signatures, SIGNATURES_FIELDS) && signerShape && witnessListShape,
    witnessShapesValid,
    evidenceShapeValid,
    forbiddenKeysAbsent(receipt, ECONOMIC_FIELDS),
    forbiddenKeysAbsent(receipt, PRIVATE_FIELDS),
  ];

  const valid = core["receipt-shape-valid?"](...values);
  return {
    valid,
    object,
    provider: provider as SignerSignature | undefined,
    witnesses: (witnessListShape ? witnesses : []) as SignerSignature[],
    cids,
  };
}

function requireVerifiers(verifiers: Partial<EvidenceVerifiers> | undefined): asserts verifiers is EvidenceVerifiers {
  for (const name of [
    "canonicalize",
    "digestValid",
    "signatureValid",
    "policyValid",
    "evidenceValid",
  ] as const) {
    if (typeof verifiers?.[name] !== "function") {
      throw new TypeError(`service evidence verifier ${name} is required`);
    }
  }
}

function canonicalBody(receipt: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(receipt).filter(([key]) => key !== "event-id" && key !== "signatures"),
  );
}

async function checkReceipt(
  core: EvidenceCore,
  receipt: unknown,
  verifiers: Partial<EvidenceVerifiers> | undefined,
) {
  requireVerifiers(verifiers);
  const projected = projectReceipt(core, receipt);
  if (!projected.valid || !projected.provider) {
    throw new TypeError("service evidence has invalid shape");
  }

  const body = canonicalBody(projected.object);
  const canonical = await verifiers.canonicalize(body);
  if (typeof canonical !== "string" || canonical.length > 100_000) {
    throw new TypeError("canonical service evidence body is invalid or too large");
  }
  const eventId = normalizedString(projected.object["event-id"]);
  const digestValid = await verifiers.digestValid(canonical, eventId);
  const message = core["signing-message"](eventId);
  let providerSignatureValid = false;
  let witnessesSignaturesValid = false;
  if (digestValid === true) {
    providerSignatureValid = (await verifiers.signatureValid(message, projected.provider)) === true;
    witnessesSignaturesValid =
      providerSignatureValid &&
      (
        await Promise.all(
          projected.witnesses.map((signer) => verifiers.signatureValid(message, signer)),
        )
      ).every((result) => result === true);
  }
  let policyValid = false;
  let evidenceValid = false;
  if (digestValid === true && providerSignatureValid && witnessesSignaturesValid) {
    [policyValid, evidenceValid] = await Promise.all([
      verifiers.policyValid(projected.object),
      verifiers.evidenceValid(projected.object),
    ]);
    policyValid = policyValid === true;
    evidenceValid = evidenceValid === true;
  }
  if (
    !core["verification-complete?"](
      digestValid === true,
      providerSignatureValid,
      witnessesSignaturesValid,
      policyValid,
      evidenceValid,
    )
  ) {
    throw new TypeError("service evidence verification failed");
  }
  return { ...projected, body, canonical };
}

export function emptyLedger(): EvidenceLedger {
  return { events: new Map<string, string>(), nonces: new Map<string, string>() };
}

export async function verifyReceipt<T>(
  core: EvidenceCore,
  receipt: T,
  verifiers: EvidenceVerifiers,
): Promise<T> {
  await checkReceipt(core, receipt, verifiers);
  return receipt;
}

export async function admitReceipt(
  core: EvidenceCore,
  ledger: EvidenceLedger,
  receipt: unknown,
  verifiers: EvidenceVerifiers,
): Promise<AdmissionResult> {
  if (!(ledger?.events instanceof Map) || !(ledger?.nonces instanceof Map)) {
    throw new TypeError("service evidence ledger must contain event and nonce maps");
  }
  const checked = await checkReceipt(core, receipt, verifiers);
  const eventId = normalizedString(checked.object["event-id"]);
  const orderId = normalizedString(checked.object["order-id"]);
  const nonce = normalizedString(checked.object.nonce);
  const nonceKey = `${orderId.length}:${orderId}${nonce.length}:${nonce}`;
  const priorBody = ledger.events.get(eventId);
  const decision = Number(
    core["admission-code"](
      ledger.events.has(eventId),
      priorBody === checked.canonical,
      ledger.nonces.has(nonceKey),
    ),
  );

  if (decision === 1) {
    return { ledger, status: "duplicate", eventId, economicActions: [] };
  }
  if (decision === -1) throw new TypeError("service evidence event-id collision");
  if (decision === -2) {
    throw new TypeError("service evidence nonce already used for this order");
  }
  if (decision !== 0) {
    throw new TypeError("service evidence core returned an invalid replay decision");
  }
  ledger.events.set(eventId, checked.canonical);
  ledger.nonces.set(nonceKey, eventId);
  return { ledger, status: "accepted", eventId, economicActions: [] };
}
