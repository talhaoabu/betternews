import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { db } from "@/adapter";
import type { Context } from "@/context";
import { postsTable } from "@/db/schemas/posts";
import { loggedIn } from "@/middleware/loggedIn";
import { createPostSchema, type SuccessResponse } from "@/shared/types";

export const postRouter = new Hono<Context>()
  // ── ① CREATE POST ──────────────────────
  .post("/", loggedIn, zValidator("form", createPostSchema), async (c) => {
    const { title, url, content } = c.req.valid("form");
    const user = c.get("user")!;

    const [post] = await db
      .insert(postsTable)
      .values({ title, url, content, userId: user.id })
      .returning({ id: postsTable.id });

    return c.json<SuccessResponse<{ postId: number }>>(
      { success: true, message: "Post created", data: { postId: post!.id } },
      201,
    );
  });