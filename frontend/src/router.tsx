import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";

import { Loader2Icon } from "lucide-react";

import { ErrorComponent } from "@/components/error-component";
import { NotFound } from "@/components/not-found";

import { routeTree } from "./routeTree.gen";

export const queryClient = new QueryClient();

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // data আসতে দেরি হলে: ঘুরন্ত loader
    defaultPendingComponent: () => (
      <div className="mx-auto mt-8 flex flex-col items-center justify-center">
        <Loader2Icon className="animate-spin" />
        <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
      </div>
    ),
    // ভুল URL: 404 page
    defaultNotFoundComponent: NotFound,
    // কোনো page-এ error: error page
    defaultErrorComponent: ({ error }) => (
      <ErrorComponent error={error as Error} />
    ),
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
