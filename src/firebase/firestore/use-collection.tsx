'use client';

import { useState, useEffect, useCallback } from 'react';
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

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * 
 * ⚠️ CRITICAL: The query passed to this hook MUST be memoized with `useMemo`
 * to prevent infinite re-renders and excessive Firestore reads. The hook will
 * not function correctly if a new query object is created on every render.
 * 
 * @example
 * const membersQuery = useMemo(() => {
 *   if (!firestore) return null;
 *   return query(collection(firestore, 'members'));
 * }, [firestore]);
 * const { data, isLoading, error } = useCollection(membersQuery);
 */
export function useCollection<T = any>(
  query:
    | CollectionReference<DocumentData>
    | Query<DocumentData>
    | null
    | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!query);
  const [error, setError] = useState<FirestoreError | Error | null>(null);
  const [nonce, setNonce] = useState(0);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!query) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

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
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: (query as Query).toString(), // A simplified path representation
        });
        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      },
    );

    // Cleanup function that runs when the component unmounts or deps change
    return () => unsubscribe();
  }, [query, nonce]); // Effect depends on the memoized query and the refetch nonce

  return { data, isLoading, error, refetch };
}
