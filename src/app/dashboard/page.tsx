'use client';

import { useAccount, useReadContract } from 'wagmi';
import type { Address } from 'viem';
import { formatUnits } from 'viem';
import ConnectGate from '@/components/ConnectGate';
import NetworkGuard from '@/components/NetworkGuard';
import { ADDR, abiVault, abiERC20, abiOracle, abiRouter, abiCompliance, abiController } from '@/lib/contracts';

export default function Dashboard() {
  return (
    <ConnectGate>
      <NetworkGuard>
        <DashboardInner />
      </NetworkGuard>
    </ConnectGate>
  );
}

function DashboardInner() {
  const { address } = useAccount();

  const policy = useReadContract({ abi: abiOracle, address: ADDR.ORACLE, functionName: 'policyOf', args: [ADDR.RWA] });
  const price  = useReadContract({ abi: abiRouter, address: ADDR.ROUTER, functionName: 'priceE18', args: [ADDR.RWA] });

  const shareBal = useReadContract({
    abi: abiVault, address: ADDR.VAULT, functionName: 'balanceOf',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });

  const rwaBal = useReadContract({
    abi: abiERC20, address: ADDR.RWA, functionName: 'balanceOf',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });

  const debtBal = useReadContract({
    abi: abiERC20, address: ADDR.DEBT, functionName: 'balanceOf',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });

  const rwaDecimals = useReadContract({ abi: abiERC20, address: ADDR.RWA, functionName: 'decimals' });
  const sharesTotalSupply = useReadContract({ abi: abiVault, address: ADDR.VAULT, functionName: 'totalSupply' });
  const vaultTotalAssets  = useReadContract({ abi: abiVault, address: ADDR.VAULT, functionName: 'totalAssets' });
  const compliance = useReadContract({
    abi: abiCompliance, address: ADDR.COMPLIANCE, functionName: 'allowed',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });
  const depth = useReadContract({
    abi: abiController, address: ADDR.CONTROLLER, functionName: 'userDepth',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });

  const px    = price.data ? (price.data as readonly [bigint, bigint])[0] : BigInt(0);
  const pxTs  = price.data ? (price.data as readonly [bigint, bigint])[1] : BigInt(0);
  const dec   = Number(rwaDecimals.data ?? 18);
  const fmt   = (v: bigint, d = dec) => formatUnits(v ?? BigInt(0), d);

  const pol   = policy.data as any;
  const ltv   = pol ? Number(pol.maxLtvBps) / 100 : 0;
  const mDepth= pol ? Number(pol.maxDepth) : 0;
  const flags = pol ? Number(pol.flags) : 0;

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 space-y-10">
      <h1 className="text-3xl font-bold mt-8">Dashboard</h1>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Compliance">{compliance.data ? '✅ Allowed' : '❌ Not allowed'}</Card>
        <Card title="Price (RWA)">
          ${px ? (Number(px) / 1e18).toFixed(4) : '-'}{' '}
          <span className="text-white/50">
            (last {pxTs ? `${Math.max(0, Math.floor((Date.now()/1000 - Number(pxTs))/60))}m` : '-'} ago)
          </span>
        </Card>
        <Card title="Policy">LTV ≤ <b>{ltv}%</b> · Depth ≤ <b>{mDepth}</b> · Flags: <code>{flags}</code></Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Your RWA balance">{rwaBal.data ? fmt(rwaBal.data as bigint) : '0'}</Card>
        <Card title="Your Vault Shares">{shareBal.data ? formatUnits(shareBal.data as bigint, 18) : '0'}</Card>
        <Card title="Your Debt (SRD/USDC)">{debtBal.data ? formatUnits(debtBal.data as bigint, 18) : '0'}</Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Vault TVL (assets)">
          <p>{vaultTotalAssets.data ? fmt(vaultTotalAssets.data as bigint) : '0'} RWA</p>
          <p className="text-white/60 text-sm">Total shares: {sharesTotalSupply.data ? formatUnits(sharesTotalSupply.data as bigint, 18) : '0'}</p>
        </Card>
        <Card title="Your Rehypo Depth">{depth.data ? Number(depth.data) : 0}</Card>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-white/70 text-sm mb-2">{title}</div>
      <div className="text-lg">{children}</div>
    </div>
  );
}
