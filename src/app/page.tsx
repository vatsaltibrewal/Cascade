import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HomeGradient } from '@/components/GradientBlinds';

export default function Home() {
  return (
    <main className="relative min-h-dvh">
      <HomeGradient
        gradientColors={['#0b1220', '#0d1a3a', '#1e40af', '#1d4ed8']}
        angle={15}
        noise={0.22}
        blindCount={13}
        blindMinWidth={56}
        spotlightRadius={0.36}
        spotlightSoftness={1.6}
        spotlightOpacity={0.42}
        mouseDampening={0.15}
        distortAmount={0}
        shineDirection="left"
        mixBlendMode="normal"
      />

      {/* Content above gradient */}
      <section className="relative z-[2] flex min-h-dvh items-center">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
            The Future of RWAs<br />Starts Here
          </h1>
          <p className="mt-6 text-lg md:text-xl text-white/80">
            Access higher yields on your RWAs + lowest collateral loans by pledging your assets.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Button size="lg" className="bg-white text-black hover:bg-white/90">
              Join Waitlist
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/dashboard">
                Explore Testnet
                <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
