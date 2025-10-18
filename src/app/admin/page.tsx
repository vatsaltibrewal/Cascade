'use client';

import ConnectGate from '@/components/ConnectGate';
import NetworkGuard from '@/components/NetworkGuard';
import AdminGuard from '@/components/AdminGuard';
import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import type { Address } from 'viem';
import { Button } from '@/components/ui/button';
import { ADDR, abiCompliance, abiOracle } from '@/lib/contracts';

export default function AdminPage() {
  return (
    <ConnectGate>
      <NetworkGuard>
        <AdminGuard>
          <AdminInner />
        </AdminGuard>
      </NetworkGuard>
    </ConnectGate>
  );
}

function AdminInner() {
  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 space-y-10">
      <h1 className="text-3xl font-bold mt-8">Admin</h1>
      <AllowlistCard />
      <PolicyCard />
    </div>
  );
}

function AllowlistCard() {
  const [user, setUser] = useState('');
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const setAllowed = async (ok: boolean) => {
    await writeContract({
      abi: abiCompliance,
      address: ADDR.COMPLIANCE,
      functionName: 'setAllowed',
      args: [user as Address, ok],
    });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
      <h2 className="text-xl font-semibold">Compliance Allowlist</h2>
      <input
        value={user}
        onChange={(e) => setUser(e.target.value)}
        placeholder="0x... user address"
        className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
      />
      <div className="flex gap-3">
        <Button onClick={() => setAllowed(true)} disabled={isPending} className="bg-white text-black hover:bg-white/90">Allow</Button>
        <Button onClick={() => setAllowed(false)} disabled={isPending} className="bg-white/10 text-white hover:bg-white/20">Remove</Button>
      </div>
      {(isPending || confirming) && <p className="text-sm text-white/60">Waiting for confirmation…</p>}
      {error && <p className="text-sm text-red-400">Error: {String(error.message || error)}</p>}
      {isSuccess && <p className="text-sm text-green-400">Saved ✅</p>}
    </div>
  );
}

function PolicyCard() {
  const [maxLtvBps, setLtv] = useState('6000');
  const [maxDepth, setDepth] = useState('2');
  const [days, setDays]       = useState('3');
  const [flags, setFlags]     = useState('0');

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const pushPolicy = async () => {
    const validUntil = BigInt(Math.floor(Date.now()/1000 + Number(days)*86400));
    await writeContract({
      abi: abiOracle,
      address: ADDR.ORACLE,
      functionName: 'pushPolicyBySigner',
      args: [ ADDR.RWA, { maxLtvBps: BigInt(maxLtvBps), maxDepth: Number(maxDepth), validUntil, flags: Number(flags) } ],
    });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
      <h2 className="text-xl font-semibold">Risk Policy</h2>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Max LTV (bps)" value={maxLtvBps} onChange={setLtv} />
        <Field label="Max Depth"    value={maxDepth}  onChange={setDepth} />
        <Field label="Valid (days)" value={days}      onChange={setDays} />
        <Field label="Flags (bitmask)" value={flags}  onChange={setFlags} />
      </div>
      <Button onClick={pushPolicy} disabled={isPending} className="bg-white text-black hover:bg-white/90">
        {isPending ? 'Pushing…' : 'Push Policy'}
      </Button>
      {(isPending || confirming) && <p className="text-sm text-white/60">Waiting for confirmation…</p>}
      {error && <p className="text-sm text-red-400">Error: {String(error.message || error)}</p>}
      {isSuccess && <p className="text-sm text-green-400">Policy updated ✅</p>}
      <p className="text-xs text-white/50 mt-2">flags: bit0 pauseDeposits, bit1 pauseBorrows, bit2 pauseLoops</p>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-white/70">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2" />
    </div>
  );
}
