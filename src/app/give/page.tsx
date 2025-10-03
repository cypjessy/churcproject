
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, CreditCard, Gift, ShieldCheck, Copy } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';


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
            <motion.div
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Card className="bg-card/60 dark:bg-card/30 backdrop-blur-lg border">
                  <CardHeader className="text-center">
                      <CardTitle className="font-headline text-3xl">Give via M-Pesa</CardTitle>
                      <CardDescription>Choose a giving option below.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-6 p-6">
                      <Card className="p-6 text-center bg-background">
                        <CardTitle className="font-headline text-xl mb-2">General Giving</CardTitle>
                        <CardDescription className="mb-4">For Tithes & Offerings</CardDescription>
                        <p className="text-sm text-muted-foreground">Paybill:</p>
                        <p className="text-2xl font-bold font-mono tracking-widest">222111</p>
                        <p className="text-sm text-muted-foreground mt-2">Account:</p>
                        <p className="text-2xl font-bold font-mono tracking-widest">2112407</p>
                      </Card>
                      <Card className="p-6 text-center bg-background">
                        <CardTitle className="font-headline text-xl mb-2">Partner With Us</CardTitle>
                        <CardDescription className="mb-4">To support our mission</CardDescription>
                        <p className="text-sm text-muted-foreground">Paybill:</p>
                        <p className="text-2xl font-bold font-mono tracking-widest">171133</p>
                         <p className="text-sm text-muted-foreground mt-2">Account:</p>
                        <p className="text-lg font-semibold font-mono tracking-widest text-muted-foreground">(Your Name)</p>
                      </Card>
                  </CardContent>
                   <CardContent>
                      <div className="text-center text-sm text-muted-foreground flex items-center justify-center">
                          <ShieldCheck className="mr-2 h-4 w-4 text-green-500" />
                          <span>All transactions are secure.</span>
                      </div>
                  </CardContent>
              </Card>
            </motion.div>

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
