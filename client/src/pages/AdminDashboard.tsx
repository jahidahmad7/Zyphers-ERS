import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent } from "@/hooks/use-events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Users, LogOut, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, type InsertEvent, type Event } from "@shared/schema";
import { format } from "date-fns";

// Ensure auth protection
function useAuthProtection() {
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!localStorage.getItem("isAdmin")) {
      setLocation("/admin");
    }
  }, [setLocation]);
}

export default function AdminDashboard() {
  useAuthProtection();
  const [, setLocation] = useLocation();
  const { data: events, isLoading } = useEvents();
  const deleteMutation = useDeleteEvent();

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    setLocation("/admin");
  };

  return (
    <div className="min-h-screen bg-muted/10">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex flex-col">
          <h1 className="text-2xl font-display font-bold text-foreground">Zyphers Event System</h1>
          <p className="text-xs text-muted-foreground">Admin Dashboard</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost">View Public Site</Button>
          </Link>
          <Button variant="outline" onClick={handleLogout} className="text-destructive hover:text-destructive" data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Dashboard Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg border p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Total Events</p>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-total-events">{events?.length || 0}</p>
          </div>
          <div className="bg-white rounded-lg border p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Total Registrations</p>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-total-registrations">
              {events?.reduce((sum, e) => sum + e.registeredCount, 0) || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg border p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Upcoming Events</p>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-upcoming-events">
              {events?.filter(e => new Date(e.date) > new Date()).length || 0}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-lg font-semibold text-muted-foreground">Manage Events</h2>
          <EventDialog />
        </div>

        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Event Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Registrations</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : events?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No events found. Create your first one!
                  </TableCell>
                </TableRow>
              ) : (
                events?.map((event) => (
                  <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                    <TableCell className="font-medium">{event.name}</TableCell>
                    <TableCell>{format(new Date(event.date), "MMM d")}</TableCell>
                    <TableCell>{event.time || "—"}</TableCell>
                    <TableCell className="text-sm">{event.location}</TableCell>
                    <TableCell>
                      {event.category && (
                        <Badge variant="outline" className="text-xs capitalize">{event.category}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={event.registeredCount >= event.capacity ? "destructive" : "secondary"} data-testid={`badge-capacity-${event.id}`}>
                        {event.registeredCount}/{event.capacity}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Link href={`/admin/events/${event.id}/attendees`}>
                        <Button variant="ghost" size="icon" title="View Attendees" data-testid={`button-attendees-${event.id}`}>
                          <Users className="w-4 h-4 text-primary" />
                        </Button>
                      </Link>
                      <EventDialog event={event} />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        title="Delete"
                        data-testid={`button-delete-event-${event.id}`}
                        onClick={() => {
                          if(confirm("Are you sure? This will also delete all registrations.")) {
                            deleteMutation.mutate(event.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}

function EventDialog({ event }: { event?: Event }) {
  const [open, setOpen] = useState(false);
  const isEditing = !!event;
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  
  const form = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: event || {
      name: "",
      date: "",
      location: "",
      capacity: 100,
    },
  });

  const onSubmit = (data: InsertEvent) => {
    // Ensure capacity is a number (html input returns string sometimes)
    const payload = { ...data, capacity: Number(data.capacity) };
    
    if (isEditing) {
      updateMutation.mutate(
        { id: event.id, data: payload },
        { onSuccess: () => setOpen(false) }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => {
        setOpen(false);
        form.reset();
      }});
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEditing ? (
          <Button variant="ghost" size="icon" title="Edit">
            <Pencil className="w-4 h-4 text-muted-foreground" />
          </Button>
        ) : (
          <Button className="shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Event" : "Create New Event"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Event Name</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" {...form.register("date")} />
              {form.formState.errors.date && <p className="text-sm text-destructive">{form.formState.errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input id="time" type="time" {...form.register("time")} />
              {form.formState.errors.time && <p className="text-sm text-destructive">{form.formState.errors.time.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" {...form.register("location")} />
            {form.formState.errors.location && <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" placeholder="Brief event description" {...form.register("description")} />
            {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select {...form.register("category")} className="w-full px-3 py-2 border rounded-md border-input bg-background text-sm">
                <option value="">Select category</option>
                <option value="workshop">Workshop</option>
                <option value="seminar">Seminar</option>
                <option value="social">Social</option>
                <option value="other">Other</option>
              </select>
              {form.formState.errors.category && <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input id="capacity" type="number" {...form.register("capacity", { valueAsNumber: true })} />
              {form.formState.errors.capacity && <p className="text-sm text-destructive">{form.formState.errors.capacity.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (isEditing ? "Save Changes" : "Create Event")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
