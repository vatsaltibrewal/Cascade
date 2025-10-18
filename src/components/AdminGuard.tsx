'use client';
import { useAccount } from 'wagmi';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { address } = useAccount();
  const admin = (process.env.NEXT_PUBLIC_ADMIN_ADDRESS ?? '').toLowerCase();

  if (!address || address.toLowerCase() !== admin) {
    return (
      <div className="mx-auto max-w-md mt-24 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <p className="text-white/90">403 — Admin only.</p>
      </div>
    );
  }
  return <>{children}</>;
}
