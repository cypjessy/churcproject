
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-background/80 py-8 mt-16 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
        <p className="text-lg font-semibold text-foreground">Sanctuary Online</p>
        <p className="text-muted-foreground">123 Faith Ave, Hope City, 12345 • contact@sanctuary.online • (123) 456-7890</p>
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Sanctuary Online. All rights reserved.</p>
      </div>
    </footer>
  );
}
