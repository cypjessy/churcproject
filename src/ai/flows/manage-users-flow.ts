
'use server';
/**
 * @fileOverview A secure flow for managing Firebase Authentication users.
 * This flow uses the Firebase Admin SDK to perform privileged operations
 * that are not safe to expose on the client side.
 *
 * - listUsers: Fetches a list of all users.
 * - deleteUser: Deletes a user by their UID.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAuth, UserRecord } from 'firebase-admin/auth';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { firebaseConfig } from '@/firebase/config';
import { credential } from 'firebase-admin';

// Ensure Firebase Admin is initialized only once
let adminApp: App;
if (!getApps().length) {
  // In a real production environment, you would use applicationDefault()
  // or a service account file. For this context, we check for env vars.
  const serviceAccount = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON 
    ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON)
    : undefined;

  adminApp = initializeApp({
    credential: serviceAccount ? credential.cert(serviceAccount) : undefined,
    projectId: firebaseConfig.projectId,
  });
} else {
  adminApp = getApps()[0];
}

// --- List Users ---

const ListUsersOutputSchema = z.array(
  z.custom<UserRecord>()
);
export type ListUsersOutput = z.infer<typeof ListUsersOutputSchema>;

export async function listUsers(): Promise<ListUsersOutput> {
  return listUsersFlow();
}

const listUsersFlow = ai.defineFlow(
  {
    name: 'listUsersFlow',
    outputSchema: ListUsersOutputSchema,
  },
  async () => {
    try {
      const userRecords = await getAuth(adminApp).listUsers();
      // We need to serialize and deserialize the user records to make them transferable
      // as they are complex objects with methods.
      return JSON.parse(JSON.stringify(userRecords.users));
    } catch (error: any) {
      console.error("Error listing users:", error);
      throw new Error(`Failed to list users: ${error.message}`);
    }
  }
);


// --- Delete User ---

const DeleteUserInputSchema = z.string().describe("The UID of the user to delete.");
export type DeleteUserInput = z.infer<typeof DeleteUserInputSchema>;

export async function deleteUserByUid(uid: DeleteUserInput): Promise<void> {
  return deleteUserFlow(uid);
}

const deleteUserFlow = ai.defineFlow(
  {
    name: 'deleteUserFlow',
    inputSchema: DeleteUserInputSchema,
  },
  async (uid) => {
    if (!uid) {
        throw new Error("UID is required to delete a user.");
    }
    try {
      await getAuth(adminApp).deleteUser(uid);
      console.log(`Successfully deleted user: ${uid}`);
    } catch (error: any) {
      console.error(`Error deleting user ${uid}:`, error);
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }
);
