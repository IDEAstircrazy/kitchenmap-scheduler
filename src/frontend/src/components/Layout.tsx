import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  CalendarDays,
  ChefHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { useRestaurant } from "../hooks/use-restaurant";
import { useAppStore } from "../store";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      to={item.href}
      data-ocid={`nav.${item.label.toLowerCase()}.link`}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-smooth",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
      )}
    >
      {item.icon}
      <span>{item.label}</span>
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { logout, principalId } = useAuth();
  const { currentRestaurant } = useRestaurant();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { identity } = useInternetIdentity();

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "Kitchen",
      href: currentRestaurant ? `/kitchen/${currentRestaurant.id}` : "/",
      icon: <ChefHat className="w-4 h-4" />,
    },
    {
      label: "Schedule",
      href: "/",
      icon: <CalendarDays className="w-4 h-4" />,
    },
    {
      label: "Employees",
      href: currentRestaurant ? `/employees/${currentRestaurant.id}` : "/",
      icon: <Users className="w-4 h-4" />,
    },
  ];

  const shortId = principalId
    ? `${principalId.slice(0, 5)}...${principalId.slice(-3)}`
    : "";
  const initials = identity ? shortId.slice(0, 2).toUpperCase() : "??";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-subtle">
        <div className="flex items-center justify-between px-4 h-14">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="nav.logo.link"
          >
            <div className="w-7 h-7 rounded-md bg-primary/20 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-semibold text-foreground text-sm">
              <span className="text-primary">KitchenMap</span>
              <span className="text-muted-foreground font-normal ml-1">
                Scheduler
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.split(":")[0])
                }
              />
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              data-ocid="nav.theme_toggle.button"
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-foreground"
              data-ocid="nav.notifications.button"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 rounded-full bg-primary/20 text-primary font-semibold text-xs hover:bg-primary/30"
                  data-ocid="nav.user.button"
                >
                  {initials}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-xs text-muted-foreground truncate">
                    {principalId}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-destructive cursor-pointer"
                  data-ocid="nav.logout.button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-muted-foreground"
              onClick={() => setMobileMenuOpen((v) => !v)}
              data-ocid="nav.mobile_menu.button"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-border bg-card px-4 py-2 flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.split(":")[0])
                }
              />
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-6 py-3">
        <p className="text-xs text-muted-foreground text-center">
          &copy; {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
