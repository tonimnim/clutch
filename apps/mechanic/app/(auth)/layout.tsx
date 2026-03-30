export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
            <span className="text-xl font-bold text-white">c</span>
          </div>
          <span className="text-2xl font-bold text-brand-900">Clutch</span>
        </div>
        {children}
      </div>
    </div>
  );
}
