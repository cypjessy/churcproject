import Link from "next/link";
import { Church, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { NAV_LINKS } from "@/lib/placeholder-data";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-start col-span-1">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Church className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold font-headline">
                Sanctuary Online
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              A place of hope, faith, and community.
            </p>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">Navigate</h3>
              <ul className="space-y-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Service Times</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Sunday: 9:00 AM & 11:00 AM</li>
                <li>Wednesday: 7:00 PM</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>123 Faith Ave, Hope City, 12345</li>
                <li>(123) 456-7890</li>
                <li>contact@sanctuary.online</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <div className="flex space-x-4">
                <Link href="#" aria-label="Facebook">
                  <Facebook className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
                <Link href="#" aria-label="Twitter">
                  <Twitter className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
                <Link href="#" aria-label="Instagram">
                  <Instagram className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
                 <Link href="#" aria-label="YouTube">
                  <Youtube className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Sanctuary Online. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
