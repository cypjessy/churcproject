
/**
 * @fileOverview Types and schemas for the user management flow.
 */

import { z } from 'zod';
import type { UserRecord } from 'firebase-admin/auth';

// --- List Users Types ---

export const ListUsersOutputSchema = z.array(
  z.custom<UserRecord>()
);
export type ListUsersOutput = z.infer<typeof ListUsersOutputSchema>;


// --- Delete User Types ---

export const DeleteUserInputSchema = z.string().describe("The UID of the user to delete.");
export type DeleteUserInput = z.infer<typeof DeleteUserInputSchema>;
