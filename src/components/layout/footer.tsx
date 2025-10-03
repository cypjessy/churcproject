
import Link from "next/link";
import { Facebook, Twitter, Youtube, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background/80 py-8 mt-16 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 text-center space-y-6">
        <div>
            <p className="text-lg font-semibold text-foreground">MOUNTAIN OF DELIVERANCE</p>
            <p className="text-muted-foreground mt-2">P458+6MQ, Old Nairobi Rd, Nakuru • contact@mountainofdeliverance.online • 0724 135557</p>
        </div>
        <div className="flex justify-center gap-6">
          <Link href="https://facebook.com/modnakuru" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <Facebook className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
          </Link>
          <Link href="https://twitter.com/Rev_Oracle" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
            <Twitter className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
          </Link>
          <Link href="https://youtube.com/channel/UC8b3_wPqUnFfyvKFmsm_z9w" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
            <Youtube className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
          </Link>
          <Link href="https://instagram.com/francisoracle" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <Instagram className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} MOUNTAIN OF DELIVERANCE. All rights reserved.</p>
      </div>
    </footer>
  );
}
