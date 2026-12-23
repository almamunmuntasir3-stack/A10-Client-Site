import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient()],
  fetchOptions: {
    onError: async (ctx) => {
      if (ctx.error.status === 401) {
        // Let the UI react via useSession; do not loop-redirect from here.
      }
    },
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;

/** Retrieve a short-lived JWT (15m) issued by the Better Auth JWT plugin for Express calls. */
export async function getAccessToken() {
  try {
    const res = await authClient.token();
    return res?.data?.token || res?.token || null;
  } catch {
    return null;
  }
}
