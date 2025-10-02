
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, CreditCard, Gift, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function GivePage() {
  return (
    <div className="max-w-7xl mx-auto px-4">
      <section className="bg-secondary py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">Give Generously</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            Your generosity fuels our mission to spread love and hope. Thank you for your faithful support.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4">
            <Card className="bg-card/60 dark:bg-card/30 backdrop-blur-lg border">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-3xl">Online Giving</CardTitle>
                    <CardDescription>Choose your preferred way to give.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                    <Button size="lg" className="h-24 flex flex-col gap-2 text-lg" asChild>
                        <Link href="#">
                            <CreditCard className="h-6 w-6" />
                            <span>Give via Stripe</span>
                        </Link>
                    </Button>
                    <Button size="lg" className="h-24 flex flex-col gap-2 text-lg" asChild>
                       <Link href="#">
                            <svg className="h-6 w-6" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>PayPal</title><path d="M7.336 20.553a1.48 1.48 0 0 1-1.289-.533c-.3-.38-.415-.82-.294-1.252.12-.432.417-.853.815-1.18.4-.326.855-.54 1.32-.615.341-.054.49-.12.496-.233.007-.113-.13-.26-.39-.42-.26-.16-.62-.33-1.002-.454l-1.63-1.045c-2.09-.59-3.66-2.03-3.66-4.04 0-1.29.62-2.48 1.76-3.23.95-.62 2.21-1.01 3.51-1.01h5.36c.45 0 .84.15 1.15.44.31.29.49.7.49 1.15 0 .38-.13.71-.38.99-.25.28-.59.42-.99.42H13.2c-.39 0-.73.13-.99.38-.26.25-.42.59-.42.99s.16.73.42.99c.26.25.6.38.99.38h.56c2.42 0 4.09 1.07 4.7 3.22.18.66.27 1.38.27 2.15 0 1.25-.41 2.37-1.25 3.35-.84.98-2.01 1.6-3.41 1.6h-2.12c-.52 0-.91.07-1.15.22-.24.15-.36.33-.36.56 0 .22.18.42.53.59l2.25.53c.48.09.87.27 1.18.53.31.26.5.61.56 1.04.07.43-.01.88-.29 1.25-.28.37-.69.62-1.25.62h-2.19c-.48 0-.91-.1-1.28-.29zm5.17-11.88h-1.9c-.39 0-.73.13-.99.38-.26.25-.42.59-.42.99s.16.73.42.99c.26.25.6.38.99.38h.42c.39 0 .73-.13.99-.38.26-.25.42-.59.42-.99s-.16-.73-.42-.99c-.26-.25-.6-.38-.99-.38z" fill="currentColor"/></svg>
                            <span>Give via PayPal</span>
                       </Link>
                    </Button>
                </CardContent>
                 <CardContent>
                    <div className="text-center text-sm text-muted-foreground flex items-center justify-center">
                        <ShieldCheck className="mr-2 h-4 w-4 text-green-500" />
                        <span>All transactions are secure and encrypted.</span>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-16 text-center">
                <h2 className="font-headline text-3xl font-bold">Why We Give</h2>
                <p className="mt-4 max-w-3xl mx-auto text-muted-foreground">
                    Giving is an act of worship and thanksgiving for the blessings God has given us. Your contributions support our ministries, community outreach, and global missions, allowing us to be the hands and feet of Jesus in a world that needs His love.
                </p>
                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                    <div className="flex flex-col items-center">
                        <div className="bg-accent/20 p-4 rounded-full">
                           <Heart className="h-8 w-8 text-accent" />
                        </div>
                        <h3 className="font-semibold mt-4">Support Ministries</h3>
                        <p className="text-sm text-muted-foreground mt-1">Fund our children's, youth, and adult programs.</p>
                    </div>
                     <div className="flex flex-col items-center">
                        <div className="bg-accent/20 p-4 rounded-full">
                           <Gift className="h-8 w-8 text-accent" />
                        </div>
                        <h3 className="font-semibold mt-4">Enable Outreach</h3>
                        <p className="text-sm text-muted-foreground mt-1">Help us serve the needs of our local community.</p>
                    </div>
                     <div className="flex flex-col items-center">
                        <div className="bg-accent/20 p-4 rounded-full">
                           <svg className="h-8 w-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h8a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.737 16.95l.001-.001M16.263 16.95l.001-.001M12 21V3m0 18A9 9 0 013 12h0a9 9 0 019 9zm0-18A9 9 0 0021 12h0a9 9 0 00-9-9z"></path></svg>
                        </div>
                        <h3 className="font-semibold mt-4">Advance Missions</h3>
                        <p className="text-sm text-muted-foreground mt-1">Contribute to our global mission partners.</p>                    </div>
                </div>
            </div>

        </div>
      </section>
    </div>
  );
}
