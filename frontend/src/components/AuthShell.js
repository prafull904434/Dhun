import Logo from './Logo';

/** Shared frame for the Login and Sign up pages. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-full items-center justify-center bg-base px-4 py-10">
      <div className="absolute inset-0 bg-[url('/bg1.jpg')] bg-cover bg-center opacity-20" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-base/40 via-base/80 to-base" aria-hidden="true" />
      <div className="relative w-full max-w-sm rounded-2xl border border-line bg-surface/90 p-6 shadow-2xl backdrop-blur md:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo className="mb-2 h-20" />
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        {children}
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}
