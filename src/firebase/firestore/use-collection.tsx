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
 * to prevent infinite re-renders and excessive Firestore reads. The hook will
 * issue a console warning in development if a non-memoized query is detected.
 * 
 * @example
 * const membersQuery = useMemo(() => {
 *   if (!firestore) return null;
 *   return query(collection(firestore, 'members'));
 * }, [firestore]);
 * const { data, isLoading, error } = useCollection(membersQuery);
 */
export function useCollection<T = any>(
  memoizedTargetRefOrQuery:
    | ((CollectionReference<DocumentData> | Query<DocumentData>) & { __memo?: boolean })
    | null
    | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!memoizedTargetRefOrQuery);
  const [error, setError] = useState<FirestoreError | Error | null>(null);
  const [nonce, setNonce] = useState(0);
  const prevKeyRef = useRef<string | null>(null);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const currentKey =
      memoizedTargetRefOrQuery.type === 'collection'
        ? (memoizedTargetRefOrQuery as CollectionReference).path
        : (memoizedTargetRefOrQuery as unknown as InternalQuery)._query.path.canonicalString();

    // Only re-subscribe if the query key changes or if a manual refetch is requested.
    if (prevKeyRef.current === currentKey && nonce === 0) {
      // If the key is the same and it's not a manual refetch, do nothing.
      setIsLoading(false); // Ensure loading is false if we bail early
      return;
    }
    
    prevKeyRef.current = currentKey;
    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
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
          path: currentKey,
        });
        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      },
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery, nonce]);

  // In development, warn if the query object isn't memoized.
  if (process.env.NODE_ENV === 'development') {
      // This effect runs on every render. We store the query in a ref
      // and compare it to the previous render's query.
      const queryRef = useRef(memoizedTargetRefOrQuery);
      if (
        memoizedTargetRefOrQuery &&
        queryRef.current &&
        memoizedTargetRefOrQuery !== queryRef.current // Different object reference
      ) {
        // Generate keys to check if they are functionally identical despite being different objects.
        const oldKey = queryRef.current.type === 'collection' ? queryRef.current.path : (queryRef.current as any)._query.path.canonicalString();
        const newKey = memoizedTargetRefOrQuery.type === 'collection' ? memoizedTargetRefOrQuery.path : (memoizedTargetRefOrQuery as any)._query.path.canonicalString();
        
        if (oldKey === newKey) {
            console.warn(
                '⚠️ `useCollection` received a new query object on re-render that was functionally identical to the previous one. This indicates that the query was not memoized. Please wrap the query creation in a `useMemo` hook to prevent performance issues.',
                { currentQuery: memoizedTargetRefOrQuery }
            );
        }
      }
      // Update the ref for the next render.
      queryRef.current = memoizedTargetRefOrQuery;
  }

  return { data, isLoading, error, refetch };
}
