import { motion } from "framer-motion";
import { MapPin, Calendar, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { Event } from "@shared/schema";
import { RegistrationModal } from "./RegistrationModal";

interface EventCardProps {
  event: Event & { registeredCount: number };
}

const getCategoryColor = (category?: string) => {
  switch (category) {
    case "workshop": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "seminar": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case "social": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
  }
};

export function EventCard({ event }: EventCardProps) {
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full flex flex-col hover:shadow-xl hover:border-primary/20 transition-all duration-300 group overflow-hidden border-border/60 bg-white/50 backdrop-blur-sm dark:bg-black/20">
        <div className="h-2 bg-gradient-to-r from-primary to-accent w-full" />
        <CardHeader>
          <div className="flex justify-between items-start gap-2 flex-wrap">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl font-bold leading-tight group-hover:text-primary transition-colors truncate">
                {event.name}
              </CardTitle>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap justify-end">
              {event.category && (
                <Badge className={`text-xs ${getCategoryColor(event.category)}`}>
                  {event.category}
                </Badge>
              )}
              <Badge variant={isFull ? "destructive" : "secondary"} className="shrink-0 text-xs">
                {isFull ? "Sold Out" : "Available"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-4">
          {event.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
          )}

          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">
              {format(new Date(event.date), "MMM d, yyyy")}
            </span>
          </div>

          {event.time && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="p-2 bg-primary/5 rounded-full text-primary shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">{event.time}</span>
            </div>
          )}
          
          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="text-sm">{event.location}</span>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="p-2 bg-primary/5 rounded-full text-primary shrink-0">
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
