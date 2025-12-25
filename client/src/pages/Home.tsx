import { useState, useMemo } from "react";
import { useEvents } from "@/hooks/use-events";
import { EventCard } from "@/components/EventCard";
import { Header } from "@/components/Header";
import { Loader2, CalendarX2, Search } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";

export default function Home() {
  const { data: events, isLoading, error } = useEvents();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    const term = searchTerm.toLowerCase();
    return events.filter(event =>
      event.name.toLowerCase().includes(term) ||
      event.location.toLowerCase().includes(term) ||
      event.description?.toLowerCase().includes(term) ||
      event.category?.toLowerCase().includes(term)
    );
  }, [events, searchTerm]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight"
          >
            Discover & Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Amazing Events</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground"
          >
            Browse our upcoming events and secure your spot today. Simple registration, instant confirmation.
          </motion.p>
        </div>

        {/* Search Bar */}
        {!isLoading && events && events.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto mb-10"
          >
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search events by name, location, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-6 text-base"
                data-testid="input-search-events"
              />
            </div>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-destructive">
            <p>Error loading events. Please try again later.</p>
          </div>
        ) : events && events.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground flex flex-col items-center">
            <CalendarX2 className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg">No upcoming events scheduled.</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground flex flex-col items-center">
            <CalendarX2 className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg">No events match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t py-8 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Zyphers Event System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
