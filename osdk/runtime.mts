import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import type { ExecutionMode } from "./ontology.mts";
import {
  $Actions,
  $Objects,
  $ontologyRid,
  applyNginxIngestProfile,
  recordCertificateSyncRun,
  recordIpnsRefreshRun,
  recordOperationReceipt,
  registerDistributionRelease,
  updateDistributionReleaseStatus,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const ONTOLOGY_API_NAME = "yataverse-distribution";
export const ONTOLOGY_RID = $ontologyRid;

const CIDV1_BASE32_RE = /^b[a-z2-7]{30,}$/;
const IPNS_KEY_RE = /^[a-z0-9-]+$/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;

export type ValidationCriterion = {
  configuredFailureMessage?: string;
  result: "VALID" | "INVALID";
};

export type FoundryValidationResult = {
  result: "VALID" | "INVALID";
  submissionCriteria: ValidationCriterion[];
  parameters: Record<
    string,
    {
      result: "VALID" | "INVALID";
      evaluatedConstraints: Array<{ type: string; failureMessage?: string }>;
      required: boolean;
    }
  >;
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export type StoreSnapshot = {
  objects: Record<string, Record<string, StoredObject>>;
};

export type ActionBinding =
  | { kind: "upsert"; objectType: string; primaryKey: string }
  | { kind: "modify"; objectType: string; primaryKey: string; targetParam: "objectToModifyParameter" };

export const ACTION_BINDINGS: Record<string, ActionBinding> = {
  "register-distribution-release": {
    kind: "upsert",
    objectType: "DistributionRelease",
    primaryKey: "releaseId",
  },
  "update-distribution-release-status": {
    kind: "modify",
    objectType: "DistributionRelease",
    primaryKey: "releaseId",
    targetParam: "objectToModifyParameter",
  },
  "record-ipns-refresh-run": {
    kind: "upsert",
    objectType: "IpnsRefreshRun",
    primaryKey: "runId",
  },
  "record-certificate-sync-run": {
    kind: "upsert",
    objectType: "CertificateSyncRun",
    primaryKey: "syncId",
  },
  "apply-nginx-ingest-profile": {
    kind: "upsert",
    objectType: "NginxIngestProfile",
    primaryKey: "profileId",
  },
  "record-operation-receipt": {
    kind: "upsert",
    objectType: "OperationReceipt",
    primaryKey: "receiptId",
  },
};

export type ActionApiName = keyof typeof ACTION_BINDINGS;

export function assertSafeEndpoint(endpointUrl: string): URL {
  const parsed = new URL(endpointUrl);
  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_RE.test(host)) {
    throw new Error(`OSDK_FORBIDDEN_HOST: ${host}`);
  }
  if (host !== "127.0.0.1" && host !== "localhost" && host !== "::1" && host !== "[::1]") {
    throw new Error(`OSDK_NON_LOOPBACK_REFUSED: ${endpointUrl}`);
  }
  if (parsed.port === "8788") {
    throw new Error("OSDK_RESERVED_PORT_8788_REFUSED: never bind or mutate Yataverse OSDK port 8788");
  }
  return parsed;
}

export function assertNoForbiddenHost(value: string, fieldName: string): void {
  if (FORBIDDEN_HOST_RE.test(value)) {
    throw new Error(`FORBIDDEN_GFTD_HOST in ${fieldName}: ${value}`);
  }
}

function canonicalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const child = (value as Record<string, unknown>)[key];
      if (child !== undefined) {
        sorted[key] = canonicalizeValue(child);
      }
    }
    return sorted;
  }
  return value;
}

export function computeActionDigest(actionApiName: string, parameters: Record<string, unknown>): string {
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parameters)) {
    // Allow VALIDATE_ONLY dry-run to validate the exact operational payload before VALIDATE_AND_EXECUTE.
    if (key === "executionMode") continue;
    if (value !== undefined) {
      normalized[key] = value;
    }
  }
  const canonical = JSON.stringify({
    actionApiName,
    parameters: canonicalizeValue(normalized),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function validateDomainParameters(
  actionApiName: string,
  params: Record<string, unknown>,
  objects: Record<string, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];
  const str = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const num = (key: string) => (typeof params[key] === "number" ? (params[key] as number) : Number.NaN);

  const executionMode = str("executionMode");
  if (executionMode !== "VALIDATE_ONLY" && executionMode !== "VALIDATE_AND_EXECUTE") {
    failures.push(`executionMode must be VALIDATE_ONLY or VALIDATE_AND_EXECUTE (got "${executionMode}")`);
  }

  for (const [key, val] of Object.entries(params)) {
    if (typeof val === "string" && FORBIDDEN_HOST_RE.test(val)) {
      failures.push(`forbidden *.gftd.* target in parameter "${key}"`);
    }
  }

  if (actionApiName === "register-distribution-release") {
    if (!str("releaseId").trim()) failures.push("releaseId is required");
    if (!CIDV1_BASE32_RE.test(str("cid"))) failures.push("cid must be a CIDv1 base32 string");
    if (!SHA256_HEX_RE.test(str("inventorySha256"))) failures.push("inventorySha256 must be 64 lowercase hex chars");
    if (!Number.isInteger(num("replicationFactor")) || num("replicationFactor") < 1) {
      failures.push("replicationFactor must be an integer >= 1");
    }
    if (!str("replicaZones").trim()) failures.push("replicaZones must be non-empty");
  } else if (actionApiName === "update-distribution-release-status") {
    const pk = str("objectToModifyParameter");
    if (!pk || !objects.DistributionRelease?.[pk]) {
      failures.push(`DistributionRelease "${pk}" does not exist`);
    }
  } else if (actionApiName === "record-ipns-refresh-run") {
    const cid = str("cid");
    const keyName = str("keyName");
    const networkSeq = num("networkSequence");
    const publishedSeq = num("publishedSequence");
    const outcome = str("outcome");
    if (!str("runId").trim()) failures.push("runId is required");
    if (!CIDV1_BASE32_RE.test(cid)) failures.push("cid must be a CIDv1 base32 string");
    if (!IPNS_KEY_RE.test(keyName)) failures.push("keyName must match ^[a-z0-9-]+$");
    if (!Number.isInteger(networkSeq) || networkSeq < 0) {
      failures.push("networkSequence must be a non-negative integer");
    }
    if (!Number.isInteger(publishedSeq) || publishedSeq !== networkSeq + 1) {
      failures.push("publishedSequence must equal networkSequence + 1");
    }
    if (outcome === "published" && str("resolvedTarget") !== `/ipfs/${cid}`) {
      failures.push("published IPNS refresh run must resolve to /ipfs/<cid>");
    }
  } else if (actionApiName === "record-certificate-sync-run") {
    const lineage = str("lineage");
    if (!["yataverse-apps", "kaisya-domains", "ipfs.yataverse.com"].includes(lineage)) {
      failures.push(`unsupported certificate lineage "${lineage}"`);
    }
    if (!str("sourceHost").trim() || !str("targetHost").trim()) {
      failures.push("sourceHost and targetHost are required");
    }
  } else if (actionApiName === "apply-nginx-ingest-profile") {
    if (!str("hostname").trim()) failures.push("hostname is required");
    if (!str("targetNode").trim()) failures.push("targetNode is required");
    if (!str("configDir").trim()) failures.push("configDir is required");
    if (!str("healthUrl").startsWith("https://") && !str("healthUrl").startsWith("http://127.0.0.1")) {
      failures.push("healthUrl must be https:// or loopback http://127.0.0.1");
    }
  } else if (actionApiName === "record-operation-receipt") {
    if (!str("receiptId").trim()) failures.push("receiptId is required");
    if (!str("subjectId").trim()) failures.push("subjectId is required");
    if (executionMode === "VALIDATE_AND_EXECUTE" && str("status") === "executed") {
      if (params.validatedFirst !== true) {
        failures.push("executed OperationReceipt must have validatedFirst=true");
      }
      if (!SHA256_HEX_RE.test(str("validationDigest"))) {
        failures.push("executed OperationReceipt requires 64-hex validationDigest");
      }
    }
  }

  return failures;
}

type OntologyMetadataShape = {
  ontology: {
    apiName: string;
    rid: string;
    displayName: string;
    description?: string;
  };
  objectTypes: Record<
    string,
    {
      objectType: {
        apiName: string;
        primaryKey: string;
        titleProperty: string;
        rid: string;
        properties: Record<string, { dataType: { type: string }; displayName?: string }>;
      };
      linkTypes: Array<{
        apiName: string;
        objectTypeApiName: string;
        cardinality: "ONE" | "MANY";
      }>;
    }
  >;
  actionTypes: Record<
    string,
    {
      apiName: string;
      rid: string;
      parameters: Record<string, { required: boolean; dataType: { type: string } }>;
    }
  >;
};

export interface DistributionOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => StoreSnapshot;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export function createDistributionOsdkRuntime(options?: {
  metadataPath?: string;
  storagePath?: string;
  endpointUrl?: string;
  token?: string;
}): DistributionOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18799";
  assertSafeEndpoint(endpointUrl);

  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataShape;
  const storagePath = options?.storagePath;

  const objects: Record<string, Record<string, StoredObject>> = {
    DistributionRelease: {},
    IpnsRefreshRun: {},
    CertificateSyncRun: {},
    NginxIngestProfile: {},
    OperationReceipt: {},
  };

  if (storagePath && existsSync(storagePath)) {
    const loaded = JSON.parse(readFileSync(storagePath, "utf8")) as StoreSnapshot;
    for (const [typeName, entries] of Object.entries(loaded.objects ?? {})) {
      objects[typeName] = { ...(objects[typeName] ?? {}), ...entries };
    }
  }

  const persist = () => {
    if (!storagePath) return;
    mkdirSync(dirname(storagePath), { recursive: true });
    const tmp = `${storagePath}.tmp`;
    writeFileSync(tmp, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmp, storagePath);
  };

  // Single-use VALIDATE_ONLY tickets keyed by canonical action+parameters SHA-256 digest.
  const validationTickets = new Map<string, { actionApiName: string; validatedAt: string }>();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const actionMetaByApiName = new Map<string, OntologyMetadataShape["actionTypes"][string]>();
  for (const [key, value] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, value);
    actionMetaByApiName.set(value.apiName, value);
  }

  const jsonResponse = (payload: unknown, status = 200) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json" },
    });

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl = input instanceof Request ? input.url : String(input);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/);
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]);
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 100;
      let targetType = "";
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        targetType = objectSet.objectType;
        rows = Object.values(objects[targetType] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          targetType = inner.objectType;
          rows = Object.values(objects[targetType] ?? {});
        }
        const where = objectSet.where as { type?: string; field?: string; value?: unknown } | undefined;
        if (where?.type === "eq" && typeof where.field === "string") {
          rows = rows.filter((row) => row[where.field!] === where.value);
        }
      } else if (objectSet?.type === "searchAround") {
        const link = String(objectSet.link ?? "");
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        if (link === "ipnsRefreshRuns") {
          const releaseIds = new Set<string>();
          if (inner?.type === "static" && Array.isArray(inner.objects)) {
            for (const item of inner.objects) {
              if (typeof item === "string") releaseIds.add(item);
            }
          } else if (inner?.type === "filter") {
            const where = inner.where as { type?: string; field?: string; value?: unknown } | undefined;
            if (where?.type === "eq" && where.field === "releaseId" && typeof where.value === "string") {
              releaseIds.add(where.value);
            }
          }
          rows = Object.values(objects.IpnsRefreshRun ?? {}).filter(
            (run) => releaseIds.size === 0 || releaseIds.has(String(run.releaseId ?? "")),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      // Map camelCase SDK names back to kebab-case action bindings if needed.
      const resolvedApiName =
        ACTION_BINDINGS[rawActionName] !== undefined
          ? rawActionName
          : Object.keys(ACTION_BINDINGS).find(
              (kebab) => kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            ) ?? rawActionName;
      const binding = ACTION_BINDINGS[resolvedApiName];
      if (!binding) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode = reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const domainFailures = validateDomainParameters(resolvedApiName, parameters, objects);
      const digest = computeActionDigest(resolvedApiName, parameters);

      if (domainFailures.length > 0) {
        return jsonResponse({
          validation: {
            result: "INVALID",
            submissionCriteria: domainFailures.map((msg) => ({
              configuredFailureMessage: msg,
              result: "INVALID",
            })),
            parameters: {},
          } satisfies FoundryValidationResult,
        });
      }

      if (mode === "VALIDATE_ONLY") {
        validationTickets.set(digest, {
          actionApiName: resolvedApiName,
          validatedAt: new Date().toISOString(),
        });
        return jsonResponse({
          validation: {
            result: "VALID",
            submissionCriteria: [],
            parameters: {},
          } satisfies FoundryValidationResult,
        });
      }

      // VALIDATE_AND_EXECUTE: fail-closed unless an unconsumed VALIDATE_ONLY ticket exists for this exact digest.
      const ticket = validationTickets.get(digest);
      if (!ticket || ticket.actionApiName !== resolvedApiName) {
        return jsonResponse({
          validation: {
            result: "INVALID",
            submissionCriteria: [
              {
                configuredFailureMessage:
                  "VALIDATION_REQUIRED_BEFORE_EXECUTE: VALIDATE_ONLY dry-run must pass for the exact payload before VALIDATE_AND_EXECUTE",
                result: "INVALID",
              },
            ],
            parameters: {},
          } satisfies FoundryValidationResult,
        });
      }
      validationTickets.delete(digest);

      const objMeta = metadata.objectTypes[binding.objectType].objectType;
      const titleProp = objMeta.titleProperty;

      if (binding.kind === "upsert") {
        const pk = String(parameters[binding.primaryKey]);
        const record: StoredObject = {
          ...parameters,
          __apiName: binding.objectType,
          __primaryKey: pk,
          __title: String(parameters[titleProp] ?? pk),
        };
        objects[binding.objectType][pk] = record;
        persist();
        return jsonResponse({
          validation: { result: "VALID", submissionCriteria: [], parameters: {} },
          edits: {
            type: "edits",
            edits: [{ type: "addObject", primaryKey: pk, objectType: binding.objectType }],
            addedObjectCount: 1,
            modifiedObjectsCount: 0,
            deletedObjectsCount: 0,
            addedLinksCount: 0,
            deletedLinksCount: 0,
          },
        });
      }

      const targetPk = String(parameters[binding.targetParam]);
      const existing = objects[binding.objectType][targetPk];
      const updated: StoredObject = {
        ...existing,
        ...Object.fromEntries(
          Object.entries(parameters).filter(
            ([k, v]) => k !== binding.targetParam && v !== undefined && v !== null,
          ),
        ),
        __apiName: binding.objectType,
        __primaryKey: targetPk,
      };
      updated.__title = String(updated[titleProp] ?? targetPk);
      objects[binding.objectType][targetPk] = updated;
      persist();
      return jsonResponse({
        validation: { result: "VALID", submissionCriteria: [], parameters: {} },
        edits: {
          type: "edits",
          edits: [{ type: "modifyObject", primaryKey: targetPk, objectType: binding.objectType }],
          addedObjectCount: 0,
          modifiedObjectsCount: 1,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse({ errorCode: "NOT_FOUND", errorName: "NotFound" }, 404);
  };

  const client = createClient(
    endpointUrl,
    $ontologyRid,
    async () => options?.token ?? "yataverse-distribution-local-token",
    undefined,
    fetchImpl,
  );

  return {
    client,
    ontologyRid: $ontologyRid,
    endpointUrl,
    requests,
    getSnapshot: () => structuredClone({ objects }),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export type GovernedExecutionResult = {
  executionMode: ExecutionMode;
  actionApiName: string;
  validationDigest: string;
  validationResult: "VALID" | "INVALID";
  executed: boolean;
  failureMessages: string[];
};

const ACTION_DEF_BY_API_NAME = {
  "register-distribution-release": registerDistributionRelease,
  "update-distribution-release-status": updateDistributionReleaseStatus,
  "record-ipns-refresh-run": recordIpnsRefreshRun,
  "record-certificate-sync-run": recordCertificateSyncRun,
  "apply-nginx-ingest-profile": applyNginxIngestProfile,
  "record-operation-receipt": recordOperationReceipt,
} as const;

export async function runGovernedAction<K extends keyof typeof ACTION_DEF_BY_API_NAME>(
  runtime: DistributionOsdkRuntime,
  actionApiName: K,
  params: Record<string, unknown>,
  options?: { execute?: boolean },
): Promise<GovernedExecutionResult> {
  const execute = options?.execute === true;
  const actionDef = ACTION_DEF_BY_API_NAME[actionApiName];
  const validatePayload = { ...params, executionMode: "VALIDATE_ONLY" };
  const digest = computeActionDigest(actionApiName, validatePayload);

  // Step 1: Always run VALIDATE_ONLY dry-run first via @osdk/client.
  const applyFn = runtime.client(actionDef as never) as {
    applyAction: (
      args: Record<string, unknown>,
      opts?: { $validateOnly?: boolean; $returnEdits?: boolean },
    ) => Promise<
      FoundryValidationResult & {
        validation?: FoundryValidationResult;
        type?: string;
      }
    >;
  };

  const dryRun = await applyFn.applyAction(validatePayload, { $validateOnly: true });
  const validation = dryRun?.validation ?? dryRun;
  const failureMessages = (validation?.submissionCriteria ?? [])
    .filter((c) => c.result === "INVALID")
    .map((c) => c.configuredFailureMessage ?? "validation failed");

  if (validation?.result !== "VALID") {
    return {
      executionMode: "VALIDATE_ONLY",
      actionApiName,
      validationDigest: digest,
      validationResult: "INVALID",
      executed: false,
      failureMessages,
    };
  }

  if (!execute) {
    return {
      executionMode: "VALIDATE_ONLY",
      actionApiName,
      validationDigest: digest,
      validationResult: "VALID",
      executed: false,
      failureMessages: [],
    };
  }

  // Step 2: Explicitly requested VALIDATE_AND_EXECUTE after VALIDATE_ONLY passed.
  const execPayload = { ...params, executionMode: "VALIDATE_AND_EXECUTE" };
  await applyFn.applyAction(execPayload, { $validateOnly: false, $returnEdits: true });

  return {
    executionMode: "VALIDATE_AND_EXECUTE",
    actionApiName,
    validationDigest: digest,
    validationResult: "VALID",
    executed: true,
    failureMessages: [],
  };
}

export { $Actions, $Objects };
