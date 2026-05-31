import { Splash } from "@/components/ui/Splash";

// Root-level loading UI — the branded app splash shown on initial load and
// top-level navigations. Dashboard routes have their own (more specific)
// loading skeletons that take precedence.
export default function Loading() {
  return <Splash />;
}
