export default function Template({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="app-route-enter">{children}</div>;
}
