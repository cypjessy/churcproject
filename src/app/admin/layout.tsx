export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Authentication check is removed for development
  return <div>{children}</div>;
}
