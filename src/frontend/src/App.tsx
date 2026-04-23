import { Layout } from "@/components/Layout";
import TranscribePage from "@/pages/TranscribePage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({ component: Layout });

const transcribeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: TranscribePage,
});

const routeTree = rootRoute.addChildren([transcribeRoute]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
