'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { testFirebaseConnection } from '@/ai/flows/test-firebase-connection-flow';
import { Loader2, CheckCircle, XCircle, Code } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

export default function DeveloperPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleTestConnection = async () => {
        setIsLoading(true);
        setResult(null);
        const res = await testFirebaseConnection();
        setResult(res);
        setIsLoading(false);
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
                    <Button onClick={handleTestConnection} disabled={isLoading}>
                        {isLoading ? (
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

                    {result && (
                        <Alert className={cn("mt-6", result.success ? "border-green-500/50 text-green-400" : "border-red-500/50 text-red-400")}>
                            {result.success ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                            <AlertTitle>{result.success ? 'Connection Successful' : 'Connection Failed'}</AlertTitle>
                            <AlertDescription className={cn(result.success ? "text-green-400" : "text-red-400")}>
                                {result.message}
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
        </div>
    );
}
