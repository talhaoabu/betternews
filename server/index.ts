import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";

import type { ErrorResponse } from "@/shared/types";

import type { Context } from "./context";
import { sessionMiddleware } from "./middleware/session";
import { authRouter } from "./routes/auth";
import { commentsRouter } from "./routes/comments";
import { postRouter } from "./routes/post";

//import { showRoutes } from "hono/dev";

const app = new Hono<Context>();

// ১. CORS — frontend (অন্য port) থেকে request আসতে দাও
app.use("*", cors());

// ২. Lucia middleware — প্রতি request-এ cookie পড়ে user বের করো
app.use("*", sessionMiddleware);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .basePath("/api")
  .route("/auth", authRouter)
  .route("/posts", postRouter)
  .route("/comments", commentsRouter);

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    const errResponse =
      err.res ??
      c.json<ErrorResponse>(
        {
          success: false,
          error: err.message,
          isFormError:
            typeof err.cause === "object" &&
            err.cause !== null &&
            "form" in err.cause
              ? err.cause.form === true
              : false,
        },
        err.status,
      );
    return errResponse;
  }

  // ── ২. Unexpected error: code-এ bug
  return c.json<ErrorResponse>(
    {
      success: false,
      error:
        process.env.NODE_ENV === "production"
          ? "Internal Server Error"
          : (err.stack ?? err.message),
    },
    500,
  );
});

// export default app;-এর ঠিক আগে
//
export default app;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type ApiRoutes = typeof routes;
