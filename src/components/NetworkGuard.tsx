'use client';
import { base, baseSepolia } from 'wagmi/chains';
import { useAccount, useChainId, useSwitchChain } from 'wagmi';
import { Button } from '@/components/ui/button';

type Target = 'base' | 'baseSepolia';
const TARGET: Target = 'baseSepolia';

export default function NetworkGuard({ children }: { children: React.ReactNode }) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending } = useSwitchChain();

  if (!isConnected) return <>{children}</>;

  const target = TARGET === 'base' ? base : baseSepolia;
  const wrong = chainId !== target.id;

  if (wrong) {
    return (
      <div className="mx-auto max-w-md mt-24 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <p className="mb-4 text-white/90">
          Please switch to <b>{target.name}</b> to use this app.
        </p>
        <Button
          onClick={() => switchChain({ chainId: target.id })}
          disabled={isPending}
          className="bg-white text-black hover:bg-white/90"
        >
          {isPending ? 'Switching…' : `Switch to ${target.name}`}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
