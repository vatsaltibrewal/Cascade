'use client';

import ConnectGate from '@/components/ConnectGate';
import NetworkGuard from '@/components/NetworkGuard';
import { useReadContract } from 'wagmi';
import { ADDR, abiOracle, abiRouter } from '@/lib/contracts';

export default function EarnPage() {
  return (
    <ConnectGate>
      <NetworkGuard>
        <EarnInner />
      </NetworkGuard>
    </ConnectGate>
  );
}

function EarnInner() {
  const policy = useReadContract({ abi: abiOracle, address: ADDR.ORACLE, functionName: 'policyOf', args: [ADDR.RWA] });
  const price  = useReadContract({ abi: abiRouter, address: ADDR.ROUTER, functionName: 'priceE18', args: [ADDR.RWA] });

  const ltv  = policy.data ? Number((policy.data as any).maxLtvBps) / 100 : 0;
  const px   = price.data ? (price.data as readonly [bigint, bigint])[0] : BigInt(0);

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24">
      <h1 className="text-3xl font-bold mt-8">Earn</h1>
      <p className="text-white/80 mt-3">
        Deposit approved RWA collateral, then optionally “Loop x2” to amplify yield within protocol policy limits.
        Risk is bounded by dynamic LTV and max depth caps set by the oracle.
      </p>

      <div className="grid md:grid-cols-2 gap-4 mt-8">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-white/70 text-sm mb-2">Current Policy</div>
          <div>LTV ≤ <b>{ltv}%</b></div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-white/70 text-sm mb-2">Oracle Price (RWA)</div>
          <div>${px ? (Number(px) / 1e18).toFixed(4) : '-'}</div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="text-xl font-semibold">How it works</h2>
        <ol className="mt-3 list-decimal list-inside space-y-2 text-white/90">
          <li>Approve &amp; deposit RWA into the vault.</li>
          <li>Borrow stable (testnet SRD / mainnet USDC).</li>
          <li>(Optional) Loop x2: swap borrow → buy more RWA → re-deposit (still policy-guarded).</li>
          <li>Unwind by repaying debt; withdraw when healthy.</li>
        </ol>
      </div>
    </div>
  );
}
