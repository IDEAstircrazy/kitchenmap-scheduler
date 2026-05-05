import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Navigate } from "@tanstack/react-router";
import { ChefHat, Loader2 } from "lucide-react";

export default function LoginPage() {
  const { login, isAuthenticated, isInitializing, isLoggingIn } =
    useInternetIdentity();

  if (isAuthenticated) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo + Branding */}
        <div className="flex flex-col items-center gap-4 mb-10">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center shadow-elevated">
            <ChefHat className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-display font-bold text-foreground">
              <span className="text-primary">KitchenMap</span> Scheduler
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Visual kitchen scheduling for restaurant teams
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-elevated">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-foreground">Sign In</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Use your Internet Identity to sign in securely
            </p>
          </div>

          {/* Hero preview */}
          <div className="relative rounded-lg overflow-hidden mb-6 aspect-video">
            <img
              src="/assets/generated/kitchen-hero.dim_1200x600.jpg"
              alt="Kitchen scheduling preview"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-xs text-foreground/80 font-medium">
                Drag employees onto kitchen stations. Publish in one click.
              </p>
            </div>
          </div>

          <Button
            onClick={login}
            disabled={isInitializing || isLoggingIn}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-11 transition-smooth"
            data-ocid="login.submit_button"
          >
            {isInitializing || isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isInitializing ? "Loading..." : "Signing in..."}
              </>
            ) : (
              "Sign in with Internet Identity"
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Secure, passwordless authentication. No email required.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { emoji: "🗺️", text: "Visual Map" },
            { emoji: "🔀", text: "Drag & Drop" },
            { emoji: "📱", text: "Mobile Ready" },
          ].map((f) => (
            <div
              key={f.text}
              className="bg-card border border-border rounded-lg p-3 text-center"
            >
              <div className="text-xl mb-1">{f.emoji}</div>
              <p className="text-xs text-muted-foreground font-medium">
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
