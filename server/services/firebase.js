// server/services/firebase.js — Firebase Admin stub (replaced by Supabase)
// Firebase is no longer used. This stub keeps old imports working and returns
// descriptive errors if any code path still calls Firebase-specific helpers.

export function isFirebaseInitialized() {
  return false;
}

export function getDb() {
  const err = new Error(
    'Firebase/Firestore is no longer used. All data is stored in Supabase PostgreSQL. ' +
    'If you see this error, a controller is still calling getDb() and needs to be migrated.'
  );
  err.statusCode = 503;
  throw err;
}

// Stub admin object — verifyIdToken will never be called since auth.js now
// routes all verification through Supabase JWT.
export const admin = {
  auth: () => ({
    verifyIdToken: async () => {
      throw Object.assign(
        new Error('Firebase Admin auth is not configured. Authentication is handled by Supabase.'),
        { statusCode: 503 }
      );
    },
  }),
};
