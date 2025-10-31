
'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { testFirebaseConnection } from '@/ai/flows/test-firebase-connection-flow';
import { testAfricasTalkingConnection } from '@/ai/flows/test-africastalking-connection-flow';
import { Loader2, CheckCircle, XCircle, Code, Wifi } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

export default function DeveloperPage() {
    const [isFirebaseLoading, setIsFirebaseLoading] = useState(false);
    const [firebaseResult, setFirebaseResult] = useState<{ success: boolean; message: string } | null>(null);
    
    const [isAtLoading, setIsAtLoading] = useState(false);
    const [atResult, setAtResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleTestFirebase = async () => {
        setIsFirebaseLoading(true);
        setFirebaseResult(null);
        const res = await testFirebaseConnection();
        setFirebaseResult(res);
        setIsFirebaseLoading(false);
    };
    
    const handleTestAfricasTalking = async () => {
        setIsAtLoading(true);
        setAtResult(null);
        const res = await testAfricasTalkingConnection();
        setAtResult(res);
        setIsAtLoading(false);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Developer Tools</h1>
                <p className="text-muted-foreground mt-2">
                    Use these tools to diagnose and test system integrations.
                </p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Firebase Admin Connection</CardTitle>
                    <CardDescription>
                        This test attempts to initialize the Firebase Admin SDK on the server using your
                        <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> from the <code>.env.local</code> file.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleTestFirebase} disabled={isFirebaseLoading} className="w-full sm:w-auto">
                        {isFirebaseLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Testing...
                            </>
                        ) : (
                             <>
                                <Code className="mr-2 h-4 w-4" />
                                Test Connection
                             </>
                        )}
                    </Button>

                    {firebaseResult && (
                        <Alert className={cn("mt-6", firebaseResult.success ? "border-green-500/50 text-green-400" : "border-red-500/50 text-red-400")}>
                            {firebaseResult.success ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                            <AlertTitle>{firebaseResult.success ? 'Connection Successful' : 'Connection Failed'}</AlertTitle>
                            <AlertDescription className={cn(firebaseResult.success ? "text-green-400" : "text-red-400")}>
                                {firebaseResult.message}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground">
                        If the test fails, please ensure your service account key is correctly formatted and pasted in the <code>.env.local</code> file.
                    </p>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Africa's Talking API Connection</CardTitle>
                    <CardDescription>
                        This test attempts to connect to the Africa's Talking API using your
                        <code>AFRICASTALKING_USERNAME</code> and <code>AFRICASTALKING_API_KEY</code> from the <code>.env.local</code> file.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleTestAfricasTalking} disabled={isAtLoading} className="w-full sm:w-auto">
                        {isAtLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Testing...
                            </>
                        ) : (
                             <>
                                <Wifi className="mr-2 h-4 w-4" />
                                Test API Connection
                             </>
                        )}
                    </Button>

                    {atResult && (
                        <Alert className={cn("mt-6", atResult.success ? "border-green-500/50 text-green-400" : "border-red-500/50 text-red-400")}>
                            {atResult.success ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                            <AlertTitle>{atResult.success ? 'Connection Successful' : 'Connection Failed'}</AlertTitle>
                            <AlertDescription className={cn(atResult.success ? "text-green-400" : "text-red-400")}>
                                {atResult.message}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground">
                        If the test fails, confirm your API key and username are correct in the <code>.env.local</code> file and that your account is active.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
