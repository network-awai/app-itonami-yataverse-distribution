import {
  admitReceipt as admitWithCore,
  emptyLedger,
  verifyReceipt as verifyWithCore,
  type AdmissionResult,
  type EvidenceCore,
  type EvidenceLedger,
  type EvidenceVerifiers,
} from "./evidence-host.mts";

export type { AdmissionResult, EvidenceCore, EvidenceLedger, EvidenceVerifiers };
export { emptyLedger };

interface CompiledCoreModule {
  readonly instantiateKotoba: (imports: Record<string, unknown>) => EvidenceCore;
}

let cachedCore: EvidenceCore | undefined;

export async function loadCompiledEvidenceCore(
  moduleUrl: string | URL = new URL("../../../dist/service-evidence-core.js", import.meta.url),
): Promise<EvidenceCore> {
  const specifier = typeof moduleUrl === "string" ? moduleUrl : moduleUrl.href;
  const mod = (await import(specifier)) as Partial<CompiledCoreModule>;
  if (typeof mod.instantiateKotoba !== "function") {
    throw new TypeError(`compiled service evidence module missing instantiateKotoba: ${specifier}`);
  }
  return mod.instantiateKotoba({});
}

export function createServiceEvidenceAdapter(core: EvidenceCore) {
  return {
    emptyLedger,
    verifyReceipt<T>(receipt: T, verifiers: EvidenceVerifiers): Promise<T> {
      return verifyWithCore(core, receipt, verifiers);
    },
    admitReceipt(
      ledger: EvidenceLedger,
      receipt: unknown,
      verifiers: EvidenceVerifiers,
    ): Promise<AdmissionResult> {
      return admitWithCore(core, ledger, receipt, verifiers);
    },
  };
}

async function getDefaultCore(): Promise<EvidenceCore> {
  if (!cachedCore) {
    cachedCore = await loadCompiledEvidenceCore();
  }
  return cachedCore;
}

export async function verifyReceipt<T>(receipt: T, verifiers: EvidenceVerifiers): Promise<T> {
  const core = await getDefaultCore();
  return verifyWithCore(core, receipt, verifiers);
}

export async function admitReceipt(
  ledger: EvidenceLedger,
  receipt: unknown,
  verifiers: EvidenceVerifiers,
): Promise<AdmissionResult> {
  const core = await getDefaultCore();
  return admitWithCore(core, ledger, receipt, verifiers);
}
