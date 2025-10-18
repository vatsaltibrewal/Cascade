'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Wallet,
  ConnectWallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from '@coinbase/onchainkit/wallet';
import { Avatar, Name, Address, EthBalance, Identity } from '@coinbase/onchainkit/identity';

function NavItem({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`rounded-[20px] px-3 py-1 text-sm transition-colors ${
        active ? 'bg-white text-black' : 'text-white/70 hover:bg-white/10'
      }`}
    >
      {label}
    </Link>
  );
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Desktop (sticky, centered via container) */}
      <header
        role="navigation"
        className={`sticky top-4 z-[9999] mx-auto hidden w-full items-center justify-between rounded-full backdrop-blur-md md:flex border transition-all duration-300
          ${isScrolled ? 'max-w-4xl px-4 border-white/20 shadow-lg' : 'max-w-6xl px-6 border-transparent'} py-2`}
        style={{ background: isScrolled ? 'rgba(15,15,15,0.8)' : 'transparent' }}
      >
        {/* Logo + brand */}
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Cascade" width={28} height={28} className="rounded" />
          <span className="font-semibold tracking-wide text-white/90">Cascade</span>
        </Link>

        {/* Center nav */}
        <nav className="hidden md:flex items-center gap-2">
          <NavItem href="/borrow" label="Borrow" />
          <NavItem href="/earn" label="Earn" />
          <NavItem href="/dashboard" label="Dashboard" />
        </nav>

        {/* Wallet */}
        <div>
          <Wallet>
            <ConnectWallet
              disconnectedLabel="Connect Wallet"
              className="rounded-[20px] bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
            >
              <Avatar className="h-5 w-5" />
              <Name className="ml-2 hidden sm:inline" />
            </ConnectWallet>
            <WalletDropdown>
              <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                <Avatar />
                <Name />
                <Address />
                <EthBalance />
              </Identity>
              <WalletDropdownDisconnect />
            </WalletDropdown>
          </Wallet>
        </div>
      </header>

      {/* Mobile (sticky too) */}
      <header
        role="navigation"
        className={`sticky top-4 z-[9999] mx-4 flex w-auto items-center justify-between rounded-full backdrop-blur-md md:hidden px-4 py-3 border transition-all duration-300
          ${isScrolled ? 'border-white/20 shadow-lg' : 'border-transparent'}`}
        style={{ background: isScrolled ? 'rgba(15,15,15,0.8)' : 'transparent' }}
      >
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Cascade" width={28} height={28} className="rounded" />
          <span className="font-semibold text-white">Cascade</span>
        </Link>

        <Wallet>
          <ConnectWallet
            disconnectedLabel="Connect"
            className="rounded-[20px] bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
          />
        </Wallet>
      </header>
    </>
  );
}
