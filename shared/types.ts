import { insertCommentsSchema } from "@/db/schemas/comments";
import { insertPostSchema } from "@/db/schemas/posts";
import { z } from "zod";

export type SuccessResponse<T = void> = {
  success: true;
  message: string;
} & (T extends void ? unknown : { data: T });

export type ErrorResponse = {
  success: false;
  error: string;
  isFormError?: boolean;
};

export const loginSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(31)
    .regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(3).max(255),
});

// ── Create post form ──
export const createPostSchema = insertPostSchema
  .pick({ title: true, url: true, content: true })
  .refine((data) => data.url || data.content, {
    message: "Either URL or Content must be provided",
    path: ["url", "content"],
  });

// ── Pagination ──
export const sortBySchema = z.enum(["points", "recent"]);
export const orderSchema = z.enum(["asc", "desc"]);

export const paginationSchema = z.object({
  limit: z.coerce.number().optional().default(10),
  page: z.coerce.number().optional().default(1),
  sortBy: sortBySchema.optional().default("points"),
  order: orderSchema.optional().default("desc"),
  author: z.optional(z.string()),
  site: z.string().optional(),
});

// ── API response types ──
export type Post = {
  id: number;
  title: string;
  url: string | null;
  content: string | null;
  points: number;
  createdAt: string;
  commentCount: number;
  author: { id: string; username: string };
  isUpvoted: boolean;
};

export type PaginatedResponse<T> = {
  pagination: { page: number; totalPages: number };
  data: T;
} & Omit<SuccessResponse, "data">;

// ── Comments ──
export const createCommentSchema = insertCommentsSchema.pick({ content: true });

export type Comment = {
  id: number;
  userId: string;
  content: string;
  points: number;
  depth: number;
  commentCount: number;
  createdAt: string;
  postId: number;
  parentCommentId: number | null;
  commentUpvotes: { userId: string }[];
  author: { username: string; id: string };
  childComments?: Comment[];
};
