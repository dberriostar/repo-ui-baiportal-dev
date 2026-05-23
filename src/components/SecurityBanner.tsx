export function SecurityBanner() {
  return (
    <div
      role="banner"
      aria-label="Security notice"
      className="w-full bg-bs-navy border-b border-bs-blue/30 py-1.5 px-4 text-center"
    >
      <p className="text-xs font-medium text-white/80 tracking-wide uppercase">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-bs-blue mr-2 align-middle" />
        Confidential — Brightstar.AI Internal Use Only
      </p>
    </div>
  );
}
