'use client';
import { useAccount } from 'wagmi';
import { Wallet, ConnectWallet } from '@coinbase/onchainkit/wallet';

export default function ConnectGate({ children }: { children: React.ReactNode }) {
  const { isConnected } = useAccount();

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-md mt-24 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <p className="mb-4 text-white/90">Please connect a wallet to continue.</p>
        <Wallet>
          <ConnectWallet
            disconnectedLabel="Connect Wallet"
            className="rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20"
          />
        </Wallet>
      </div>
    );
  }

  return <>{children}</>;
}