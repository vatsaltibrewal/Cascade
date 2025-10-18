'use client';

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import type { Address } from 'viem';
import { parseUnits, formatUnits } from 'viem';
import { useState } from 'react';
import ConnectGate from '@/components/ConnectGate';
import NetworkGuard from '@/components/NetworkGuard';
import { Button } from '@/components/ui/button';
import { ADDR, abiERC20, abiVault, abiRouter, abiOracle } from '@/lib/contracts';

export default function BorrowPage() {
  return (
    <ConnectGate>
      <NetworkGuard>
        <BorrowInner />
      </NetworkGuard>
    </ConnectGate>
  );
}

function BorrowInner() {
  const { address } = useAccount();
  const [depositAmt, setDepositAmt] = useState('');
  const [borrowAmt, setBorrowAmt]   = useState('');
  const [repayAmt, setRepayAmt]     = useState('');

  const rwaDec      = useReadContract({ abi: abiERC20, address: ADDR.RWA, functionName: 'decimals' });
  const allowance   = useReadContract({
    abi: abiERC20, address: ADDR.RWA, functionName: 'allowance',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address, ADDR.VAULT],
    query: { enabled: Boolean(address) },
  });
  const rwaBal      = useReadContract({
    abi: abiERC20, address: ADDR.RWA, functionName: 'balanceOf',
    args: [(address ?? '0x0000000000000000000000000000000000000000') as Address],
    query: { enabled: Boolean(address) },
  });

  const policy      = useReadContract({ abi: abiOracle, address: ADDR.ORACLE, functionName: 'policyOf', args: [ADDR.RWA] });
  const price       = useReadContract({ abi: abiRouter, address: ADDR.ROUTER, functionName: 'priceE18', args: [ADDR.RWA] });

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess: confirmed } = useWaitForTransactionReceipt({ hash });

  const approve = async () => {
    const dec = Number(rwaDec.data ?? 18);
    const amt = parseUnits(depositAmt || '0', dec);
    await writeContract({ abi: abiERC20, address: ADDR.RWA, functionName: 'approve', args: [ADDR.VAULT, amt] });
  };

  const deposit = async () => {
    const dec = Number(rwaDec.data ?? 18);
    const amt = parseUnits(depositAmt || '0', dec);
    await writeContract({ abi: abiVault, address: ADDR.VAULT, functionName: 'deposit', args: [amt, address as Address] });
  };

  const borrow = async () => {
    const amt = parseUnits(borrowAmt || '0', 18);
    await writeContract({ abi: abiVault, address: ADDR.VAULT, functionName: 'borrow', args: [amt] });
  };

  const repay = async () => {
    const amt = parseUnits(repayAmt || '0', 18);
    await writeContract({ abi: abiERC20, address: ADDR.DEBT, functionName: 'approve', args: [ADDR.VAULT, amt] });
    await writeContract({ abi: abiVault, address: ADDR.VAULT, functionName: 'repay', args: [amt] });
  };

  const px      = price.data ? (price.data as readonly [bigint, bigint])[0] : BigInt(0);
  const pxFmt   = px ? (Number(px) / 1e18).toFixed(4) : '-';
  const dec     = Number(rwaDec.data ?? 18);
  const balFmt  = rwaBal.data ? formatUnits(rwaBal.data as bigint, dec) : '0';
  const pol     = policy.data as any;
  const ltvMax  = pol ? Number(pol.maxLtvBps) / 100 : 0;
  const depthMax= pol ? Number(pol.maxDepth) : 0;

  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 space-y-10">
      <h1 className="text-3xl font-bold mt-8">Borrow</h1>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
        <div className="text-white/70 text-sm">RWA Balance: {balFmt}</div>
        <div className="text-white/70 text-sm">Price: ${pxFmt} · Policy: LTV ≤ {ltvMax}% · Depth ≤ {depthMax}</div>

        {/* Deposit */}
        <div className="mt-4 space-y-2">
          <label className="text-sm text-white/80">Deposit RWA</label>
          <input
            value={depositAmt}
            onChange={(e) => setDepositAmt(e.target.value)}
            placeholder="Amount"
            className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
          />
          <div className="flex gap-3">
            <Button onClick={approve} disabled={isPending} className="bg-white text-black hover:bg-white/90">
              {isPending ? 'Pending…' : 'Approve'}
            </Button>
            <Button onClick={deposit} disabled={isPending} className="bg-white/10 text-white hover:bg-white/20">
              Deposit
            </Button>
          </div>
        </div>

        {/* Borrow */}
        <div className="mt-6 space-y-2">
          <label className="text-sm text-white/80">Borrow</label>
          <input
            value={borrowAmt}
            onChange={(e) => setBorrowAmt(e.target.value)}
            placeholder="Amount"
            className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
          />
          <Button onClick={borrow} disabled={isPending} className="bg-white/10 text-white hover:bg-white/20">
            Borrow
          </Button>
        </div>

        {/* Repay */}
        <div className="mt-6 space-y-2">
          <label className="text-sm text-white/80">Repay</label>
          <input
            value={repayAmt}
            onChange={(e) => setRepayAmt(e.target.value)}
            placeholder="Amount"
            className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2"
          />
          <Button onClick={repay} disabled={isPending} className="bg-white/10 text-white hover:bg-white/20">
            Repay
          </Button>
        </div>

        {(isPending || confirming) && <p className="text-sm text-white/60">Waiting for confirmation…</p>}
        {error && <p className="text-sm text-red-400">Error: {String(error?.message || error)}</p>}
        {confirmed && <p className="text-sm text-green-400">Transaction confirmed ✅</p>}
      </div>
    </div>
  );
}
