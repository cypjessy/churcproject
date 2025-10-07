'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/** Hook return type */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
  refetch: () => void;
}

// This is an internal type and not part of the public API.
// It's used to get a stable key from a Firestore query.
interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
    };
  };
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * 
 * ⚠️ CRITICAL: The query passed to this hook MUST be memoized with `useMemo`
 * to prevent infinite re-renders and excessive Firestore reads.
 * 
 * @example
 * const membersQuery = useMemo(() => {
 *   if (!firestore) return null;
 *   return query(collection(firestore, 'members'));
 * }, [firestore]);
 * const { data, isLoading, error } = useCollection(membersQuery);
 */
export function useCollection<T = any>(
  query: Query<DocumentData> | CollectionReference<DocumentData> | null | undefined
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;

  const [data, setData] = useState<ResultItemType[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Start as true
  const [error, setError] = useState<FirestoreError | Error | null>(null);
  const [nonce, setNonce] = useState(0);

  const refetch = useCallback(() => {
    // By incrementing nonce, we can re-trigger the useEffect to re-fetch data.
    setNonce(n => n + 1);
  }, []);

  useEffect(() => {
    // If the query is null or undefined, there's nothing to fetch.
    if (!query) {
      setIsLoading(false);
      setData(null);
      setError(null);
      return;
    }

    // Start loading and clear previous errors/data.
    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as T),
          id: doc.id,
        }));
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        const currentKey =
          query.type === 'collection'
            ? (query as CollectionReference).path
            : (query as unknown as InternalQuery)._query.path.canonicalString();

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: currentKey,
        });

        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
        console.error("useCollection error:", contextualError); // Also log for easier debugging
      },
    );

    // Cleanup function to unsubscribe from the listener on component unmount.
    return () => unsubscribe();
  }, [query, nonce]); // Re-run effect if the query or nonce changes.

  return { data, isLoading, error, refetch };
}
