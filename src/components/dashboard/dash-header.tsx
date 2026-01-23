export function DashHeader({title, children}: {title: string, children?: React.ReactNode}) {
  return (
    <header className="h-12 flex items-center justify-between px-6">
      <span className="font-medium text-base">{title}</span>
      {children}
    </header>
  );
}