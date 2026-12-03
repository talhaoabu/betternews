import { createMiddleware } from "hono/factory";

import type { Context } from "@/context";
import { lucia } from "@/lucia";

export const sessionMiddleware = createMiddleware<Context>(async (c, next) => {
  const sessionId = lucia.readSessionCookie(c.req.header("Cookie") ?? "");

  // cookie-ই নেই → guest user
  if (!sessionId) {
    c.set("user", null);
    c.set("session", null);
    return next();
  }

  const { session, user } = await lucia.validateSession(sessionId);

  // session নবায়ন হয়েছে → নতুন cookie পাঠাও
  if (session && session.fresh) {
    c.header("Set-Cookie", lucia.createSessionCookie(session.id).serialize(), {
      append: true,
    });
  }

  // session অচল (মেয়াদ শেষ / মোছা) → cookie খালি করে দাও
  if (!session) {
    c.header("Set-Cookie", lucia.createBlankSessionCookie().serialize(), {
      append: true,
    });
  }

  c.set("session", session);
  c.set("user", user);
  return next();
});
