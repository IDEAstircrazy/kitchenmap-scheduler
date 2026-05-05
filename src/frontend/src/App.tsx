import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AuthGuard } from "./components/AuthGuard";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import KitchenBuilderPage from "./pages/KitchenBuilderPage";
import LoginPage from "./pages/LoginPage";
import PortalPage from "./pages/PortalPage";
import ScheduleBuilderPage from "./pages/ScheduleBuilderPage";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <AuthGuard>
      <DashboardPage />
    </AuthGuard>
  ),
});

const kitchenRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/kitchen/$restaurantId",
  component: () => (
    <AuthGuard>
      <KitchenBuilderPage />
    </AuthGuard>
  ),
});

const scheduleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/schedule/$scheduleId",
  component: () => (
    <AuthGuard>
      <ScheduleBuilderPage />
    </AuthGuard>
  ),
});

const employeesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employees/$restaurantId",
  component: () => (
    <AuthGuard>
      <EmployeesPage />
    </AuthGuard>
  ),
});

const portalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/portal",
  component: () => (
    <AuthGuard>
      <PortalPage />
    </AuthGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  dashboardRoute,
  kitchenRoute,
  scheduleRoute,
  employeesRoute,
  portalRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
