export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh">
      {/* Left — image panel (hidden on mobile) */}
      <div className="relative hidden w-1/2 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/auth-hero.webp"
          alt="Driver waiting for roadside assistance"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 via-brand-900/40 to-brand-900/20" />
        {/* Text over image */}
        <div className="absolute bottom-0 left-0 right-0 p-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <span className="text-lg font-bold text-white">c</span>
            </div>
            <span className="text-xl font-bold text-white">Clutch</span>
          </div>
          <h2 className="text-2xl font-bold text-white leading-snug">
            Never stranded.<br />
            <span className="text-brand-300">Help is minutes away.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm text-white/70 leading-relaxed">
            Connect with verified mechanics near you. Real-time tracking, direct pricing, total peace of mind.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex flex-1 items-center justify-center bg-white px-4 py-8 sm:px-8 sm:py-12">
        <div className="w-full max-w-[420px]">
          {/* Logo (visible on mobile, hidden on desktop since it's on the image) */}
          <div className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
              <span className="text-xl font-bold text-white">c</span>
            </div>
            <span className="text-2xl font-bold text-brand-900">Clutch</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
