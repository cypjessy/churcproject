
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Church, LogIn, Mail, Lock, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { getImage } from '@/lib/placeholder-images';
import Link from 'next/link';
import { logActivity } from '@/lib/logging';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const galleryBgImage = getImage('gallery-bg');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    if (!auth || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'Authentication service is not available. Please try again.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await setPersistence(auth, browserSessionPersistence);
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);

      await logActivity(firestore, {
        type: 'auth',
        action: 'login',
        description: `Admin user ${values.email} logged in successfully.`,
        userId: userCredential.user.uid
      });
      
      toast({
        title: 'Login Successful',
        description: 'Welcome back! Redirecting to your dashboard...',
      });
      router.push('/admin/dashboard');
    } catch (error: any) {
      let errorMessage = 'An unknown error occurred. Please try again.';
      let isAuthError = false;

      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          errorMessage = 'Invalid email or password. Please check your credentials.';
          isAuthError = true;
          break;
        case 'auth/invalid-email':
          errorMessage = 'The email address is not valid.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Access to this account has been temporarily disabled due to many failed login attempts. You can try again later.';
          isAuthError = true;
          break;
      }

      if (isAuthError) {
        await logActivity(firestore, {
            type: 'auth',
            action: 'failed-login',
            description: `Failed login attempt for email: ${values.email}`,
            details: { email: values.email, error: error.code }
        });
      }

      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
        <Link href="/" passHref>
          <Button variant="ghost" className="absolute top-4 left-4 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
        <div className="w-full max-w-md space-y-8">
          <div>
            <Link href="/" className="inline-block">
                <Church className="h-10 w-10 text-primary" />
            </Link>
            <h2 className="mt-6 text-3xl font-extrabold text-foreground">
              Admin Portal Sign In
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your credentials to access the church dashboard.
            </p>
          </div>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4 rounded-md shadow-sm">
                <div>
                    <label htmlFor="email-address" className="sr-only">Email address</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="email-address"
                            type="email"
                            autoComplete="email"
                            required
                            className="pl-10"
                            placeholder="Email address"
                            {...form.register('email')}
                        />
                    </div>
                     {form.formState.errors.email && (
                        <p className="text-xs text-destructive mt-1">{form.formState.errors.email.message}</p>
                    )}
                </div>
                <div>
                    <label htmlFor="password" className="sr-only">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            className="pl-10"
                            placeholder="Password"
                            {...form.register('password')}
                        />
                    </div>
                    {form.formState.errors.password && (
                        <p className="text-xs text-destructive mt-1">{form.formState.errors.password.message}</p>
                    )}
                </div>
            </div>

            <div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
      <div className="hidden lg:block relative">
        <Image
          src={galleryBgImage.imageUrl}
          alt={galleryBgImage.description}
          fill
          className="object-cover"
          data-ai-hint={galleryBgImage.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-10 left-10 text-white max-w-lg">
            <h3 className="text-4xl font-bold">A Place of Hope & Community</h3>
            <p className="mt-4 text-lg text-white/80">Managing the digital heartbeat of our church. Welcome to the command center.</p>
        </div>
      </div>
    </div>
  );
}
