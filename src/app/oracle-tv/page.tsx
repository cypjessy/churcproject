'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getImage } from '@/lib/placeholder-images';
import { ArrowLeft, Tv, HandHeart, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function OracleTvPage() {
    const oracleTvImage = getImage('oracle-tv');
    const { toast } = useToast();
    const [copiedPaybill, setCopiedPaybill] = useState(false);
    const [copiedAccount, setCopiedAccount] = useState(false);

    const paybill = '171133';
    const account = 'ORACLETV';

    const handleCopy = (text: string, type: 'paybill' | 'account') => {
        navigator.clipboard.writeText(text).then(() => {
            if (type === 'paybill') {
                setCopiedPaybill(true);
                setTimeout(() => setCopiedPaybill(false), 2000);
            } else {
                setCopiedAccount(true);
                setTimeout(() => setCopiedAccount(false), 2000);
            }
            toast({ title: 'Copied to clipboard!', description: `${type === 'paybill' ? 'Paybill number' : 'Account name'} copied.` });
        }).catch(err => {
            console.error('Failed to copy: ', err);
            toast({ title: 'Copy Failed', description: 'Could not copy to clipboard.', variant: 'destructive' });
        });
    };
    
    return (
        <div className="bg-slate-900 text-white min-h-screen">
            <div className="relative h-80 md:h-96">
                <Image
                    src={oracleTvImage.imageUrl}
                    alt={oracleTvImage.description}
                    fill
                    className="object-cover"
                    data-ai-hint={oracleTvImage.imageHint}
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                    <div className="container mx-auto">
                        <Button asChild variant="ghost" className="mb-4 text-white hover:bg-white/10 hover:text-white px-2">
                            <Link href="/">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Home
                            </Link>
                        </Button>
                        <div className="flex items-center gap-4">
                            <Tv className="h-12 w-12 text-primary" />
                            <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
                                Oracle TV
                            </h1>
                        </div>
                        <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl">Broadcasting the Gospel to the Nations</p>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-12 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <main className="lg:col-span-2 space-y-10">
                        <Card className="bg-transparent border-0 shadow-none">
                            <CardHeader className="px-0">
                                <CardTitle className="text-3xl font-bold text-primary border-b border-primary/20 pb-3">
                                    Our Vision for Media Ministry
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 text-slate-200 text-lg leading-relaxed prose prose-lg prose-invert max-w-none px-0">
                                <p>
                                    Oracle TV is the media arm of Mountain of Deliverance Church, a ministry born from a divine mandate to take the message of hope, healing, and deliverance to every home. We believe that media is one of the most powerful tools of our time to fulfill the Great Commission, reaching people where they are—in their living rooms, on their phones, and across the globe.
                                </p>
                                <p>
                                    Through television broadcasts, online streaming, and digital content, we are breaking down geographical barriers and sharing the life-changing power of Jesus Christ with thousands.
                                </p>
                            </CardContent>
                        </Card>
                        <Card className="bg-transparent border-0 shadow-none">
                            <CardHeader className="px-0">
                                <CardTitle className="text-3xl font-bold text-primary border-b border-primary/20 pb-3">
                                    Why Your Support is Vital
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 text-slate-200 text-lg leading-relaxed prose prose-lg prose-invert max-w-none px-0">
                               <p>
                                    Running a television ministry involves significant and ongoing costs. From securing airtime on broadcast networks to investing in quality production equipment and supporting a dedicated technical team, every aspect requires substantial financial resources. Your partnership is not just a donation; it is a direct investment in soul-winning and global evangelism.
                                </p>
                                <p>
                                    Your support allows us to:
                                </p>
                                <ul className="list-disc list-inside space-y-2">
                                    <li><strong>Secure Airtime:</strong> Keep our programs on television networks, reaching diverse audiences.</li>
                                    <li><strong>Improve Quality:</strong> Enhance our production value to create compelling and professional content that glorifies God.</li>
                                    <li><strong>Expand Our Reach:</strong> Explore new platforms and regions to bring the Gospel to unreached people.</li>
                                    <li><strong>Sustain Operations:</strong> Cover the day-to-day costs of running a full-time media ministry.</li>
                                </ul>
                            </CardContent>
                        </Card>
                    </main>

                    <aside className="space-y-8 lg:sticky lg:top-24 self-start">
                        <Card className="bg-slate-800/50 border border-white/10 shadow-xl">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3 text-2xl">
                                    <HandHeart className="w-8 h-8 text-yellow-400" />
                                    <span className="text-white">Partner with Oracle TV</span>
                                </CardTitle>
                                <CardDescription>
                                    Your gift today helps us broadcast the message of hope. Here’s how you can give securely via M-Pesa.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <h4 className="font-semibold text-white">M-Pesa Paybill Instructions</h4>
                                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-300">
                                        <li>Go to M-PESA on your phone</li>
                                        <li>Select "Lipa na M-PESA"</li>
                                        <li>Select "Pay Bill"</li>
                                        <li>Enter Business no. <strong>{paybill}</strong></li>
                                        <li>Enter Account no. <strong>{account}</strong></li>
                                        <li>Enter your gift amount</li>
                                        <li>Enter your M-PESA PIN and Send</li>
                                    </ol>
                                </div>
                                <div className="flex items-center space-x-2 pt-4">
                                    <div className="grid flex-1 gap-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-400">Paybill:</span>
                                            <span className="font-mono text-lg">{paybill}</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="icon" onClick={() => handleCopy(paybill, 'paybill')}>
                                        {copiedPaybill ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="grid flex-1 gap-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-400">Account:</span>
                                            <span className="font-mono text-lg">{account}</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="icon" onClick={() => handleCopy(account, 'account')}>
                                        {copiedAccount ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </div>
    );
}