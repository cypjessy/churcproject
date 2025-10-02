import Link from "next/link";
import { NAV_LINKS } from "@/lib/placeholder-data";

const ChurchIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M18 7.35a8.6 8.6 0 0 0-12 0" />
        <path d="M12 20.65V18" />
        <path d="M12 18a4.3 4.3 0 0 0 4.3-4.3A4.3 4.3 0 0 0 12 9.4a4.3 4.3 0 0 0-4.3 4.3A4.3 4.3 0 0 0 12 18Z" />
        <path d="M12 3.35v2" />
        <path d="m3.35 12h2" />
        <path d="m18.65 12h2" />
    </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.49 10.37h-2.3v-1.62c0-.58.47-.82.7-.82h1.49V5.62h-2.3c-2.49 0-3.37 1.12-3.37 3.37v1.38H7.62v2.3h2.37v6.94h2.99v-6.94h2.09l.41-2.3z"/></svg>
);

const TwitterIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.63 9.44c.01.13.01.26.01.39 0 4-3.04 8.6-8.6 8.6-1.71 0-3.3-.5-4.63-1.36.24.03.48.04.72.04 1.42 0 2.73-.49 3.76-1.3-1.32-.02-2.44-.9-2.83-2.1.18.03.37.06.56.06.27 0 .54-.04.79-.1-1.38-.28-2.42-1.5-2.42-2.96v-.04c.4.22.86.36 1.35.37-.8-.54-1.33-1.45-1.33-2.48 0-.55.15-1.07.4-1.52A8.56 8.56 0 0 0 11.1 9.7a3.3 3.3 0 0 1-.09-.84c0-2.02 1.64-3.66 3.66-3.66.95 0 1.9.4 2.54 1.04.75-.15 1.46-.42 2.1-.8-.25.77-.77 1.42-1.46 1.83.67-.08 1.3-.26 1.88-.51-.44.66-.99 1.24-1.62 1.72z"/></svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);

const YoutubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm6.2 8.35c0 .73-.07 1.76-.07 1.76s-.07.9-.5 1.33c-.56.56-1.18.56-1.47.6l-4.16.2c-1.3.07-3.13-.03-4.15-.2-.3-.04-1.04-.04-1.47-.6-.43-.43-.5-1.33-.5-1.33s-.07-1.03-.07-1.76v-1.1c0-.73.07-1.76.07-1.76s.07-.9.5-1.33c.56-.56 1.18-.56 1.47-.6l4.16-.2c1.3-.07 3.13.03 4.15.2.3.04 1.04.04 1.47.6.43.43.5 1.33.5 1.33s.07 1.03.07 1.76v1.1zm-8.3-2.98v3.25l3.2-1.62-3.2-1.63z"/></svg>
);


export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-start col-span-1">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <ChurchIcon className="h-8 w-8 text-primary transition-transform duration-300 ease-in-out group-hover:rotate-12" />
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
                  <FacebookIcon className="h-6 w-6 text-muted-foreground hover:text-primary transition-transform duration-300 ease-in-out hover:scale-110" />
                </Link>
                <Link href="#" aria-label="Twitter">
                  <TwitterIcon className="h-6 w-6 text-muted-foreground hover:text-primary transition-transform duration-300 ease-in-out hover:scale-110" />
                </Link>
                <Link href="#" aria-label="Instagram">
                  <InstagramIcon className="h-6 w-6 text-muted-foreground hover:text-primary transition-transform duration-300 ease-in-out hover:scale-110" />
                </Link>
                 <Link href="#" aria-label="YouTube">
                  <YoutubeIcon className="h-6 w-6 text-muted-foreground hover:text-primary transition-transform duration-300 ease-in-out hover:scale-110" />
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
