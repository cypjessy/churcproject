
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-background/80 py-8 mt-16 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
        <p className="text-lg font-semibold text-foreground">MOUNTAIN OF DELIVERANCE</p>
        <p className="text-muted-foreground">P458+6MQ, Old Nairobi Rd, Nakuru • contact@mountainofdeliverance.online • (123) 456-7890</p>
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} MOUNTAIN OF DELIVERANCE. All rights reserved.</p>
      </div>
    </footer>
  );
}
