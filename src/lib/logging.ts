
'use client';

import { collection, addDoc, serverTimestamp, Firestore } from 'firebase/firestore';

export type LogType = 'auth' | 'member' | 'appointment' | 'visit' | 'department' | 'giving' | 'event' | 'sermon' | 'homechurch';
export type LogAction = 'login' | 'failed-login' | 'create' | 'update' | 'delete' | 'sms_sent';

interface LogPayload {
    type: LogType;
    action: LogAction;
    description: string;
    userId?: string;
    details?: Record<string, any>;
}

export const logActivity = async (firestore: Firestore, payload: LogPayload) => {
    if (!firestore) {
        console.error("Firestore instance is not available for logging.");
        return;
    }

    try {
        const logsCollection = collection(firestore, 'logs');
        await addDoc(logsCollection, {
            ...payload,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error("Failed to log activity:", error);
    }
};
