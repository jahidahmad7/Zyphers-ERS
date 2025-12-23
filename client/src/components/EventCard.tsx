import { motion } from "framer-motion";
import { MapPin, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { Event } from "@shared/schema";
import { RegistrationModal } from "./RegistrationModal";

interface EventCardProps {
  event: Event & { registeredCount: number };
}

export function EventCard({ event }: EventCardProps) {
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full flex flex-col hover:shadow-xl hover:border-primary/20 transition-all duration-300 group overflow-hidden border-border/60 bg-white/50 backdrop-blur-sm">
        <div className="h-2 bg-gradient-to-r from-primary to-accent w-full" />
        <CardHeader>
          <div className="flex justify-between items-start gap-2">
            <CardTitle className="text-xl font-bold leading-tight group-hover:text-primary transition-colors">
              {event.name}
            </CardTitle>
            <Badge variant={isFull ? "destructive" : "secondary"} className="shrink-0">
              {isFull ? "Sold Out" : "Available"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-4">
          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">
              {format(new Date(event.date), "MMMM d, yyyy")}
            </span>
          </div>
          
          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="text-sm">{event.location}</span>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-sm">
              {isFull 
                ? "Event capacity reached" 
                : `${spotsLeft} spots remaining (${event.registeredCount}/${event.capacity})`
              }
            </span>
          </div>
        </CardContent>
        <CardFooter className="pt-4 border-t bg-muted/20">
          <RegistrationModal event={event} disabled={isFull} />
        </CardFooter>
      </Card>
    </motion.div>
  );
}
