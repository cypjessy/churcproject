
'use client';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useAuth } from '@/firebase/provider'; // Use the hook from your provider

/**
 * Custom hook to get the current authenticated user from Firebase.
 *
 * This hook abstracts the logic of listening to Firebase's authentication
 * state changes. It provides the user object, a loading state, and any
 * potential errors.
 *
 * @returns {object} An object containing:
 *  - `user`: The Firebase User object if authenticated, otherwise null.
 *  - `isUserLoading`: A boolean that is true while the auth state is being determined.
 *  - `userError`: An error object if the auth state listener fails.
 */
export function useUser() {
  const auth = useAuth(); // Get the auth instance from the context

  const [user, setUser] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userError, setUserError] = useState<Error | null>(null);

  useEffect(() => {
    // If the auth instance isn't ready, we can't determine the user.
    // Set loading to false and user to null.
    if (!auth) {
      setIsUserLoading(false);
      setUser(null);
      return;
    }

    // Subscribe to authentication state changes.
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        // When the user's state is determined (either logged in or not),
        // update the state and set loading to false.
        setUser(firebaseUser);
        setIsUserLoading(false);
      },
      (error) => {
        // If there's an error with the listener itself, capture it.
        console.error("useUser hook error:", error);
        setUserError(error);
        setIsUserLoading(false);
      }
    );

    // Clean up the subscription when the component unmounts.
    return () => unsubscribe();
  }, [auth]); // The effect depends on the auth instance.

  return { user, isUserLoading, userError };
}
