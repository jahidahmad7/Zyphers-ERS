import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CalendarDays, Lock } from "lucide-react";
import { CancelBookingModal } from "@/components/CancelBookingModal";

export function Header() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
            <CalendarDays className="w-6 h-6 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">EventFlow</span>
        </Link>

        <nav className="flex items-center gap-4">
          {!isAdmin ? (
            <>
              <CancelBookingModal />
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                  <Lock className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              </Link>
            </>
          ) : (
            <Link href="/">
              <Button variant="ghost" size="sm">Public View</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
