import { useEffect } from "react";
import { Link, useRoute, useLocation } from "wouter";
import { useEvent } from "@/hooks/use-events";
import { useEventRegistrations } from "@/hooks/use-registrations";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function AdminAttendees() {
  const [, params] = useRoute("/admin/events/:id/attendees");
  const eventId = Number(params?.id);
  
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!localStorage.getItem("isAdmin")) {
      setLocation("/admin");
    }
  }, [setLocation]);

  const { data: event, isLoading: eventLoading } = useEvent(eventId);
  const { data: registrations, isLoading: regLoading } = useEventRegistrations(eventId);

  const handleExportCSV = () => {
    if (!registrations) return;
    
    const headers = ["Name", "Email", "Phone", "Booking Ref", "Date Registered"];
    const rows = registrations.map(reg => [
      reg.name,
      reg.email,
      reg.phone,
      reg.bookingRef,
      new Date(reg.createdAt!).toLocaleDateString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${event?.name.replace(/\s+/g, '_')}_attendees.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (eventLoading || regLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }

  if (!event) return <div>Event not found</div>;

  return (
    <div className="min-h-screen bg-muted/10">
      <header className="bg-white border-b px-6 py-4">
        <div className="container mx-auto">
          <Link href="/admin/dashboard">
            <Button variant="ghost" className="mb-2 pl-0 hover:pl-2 transition-all">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-display font-bold">{event.name}</h1>
              <p className="text-muted-foreground">Attendee List ({registrations?.length || 0} registered)</p>
            </div>
            <Button variant="outline" onClick={handleExportCSV} disabled={!registrations?.length}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Booking Ref</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Registered At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registrations?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No registrations yet.
                  </TableCell>
                </TableRow>
              ) : (
                registrations?.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-mono text-xs">{reg.bookingRef}</TableCell>
                    <TableCell className="font-medium">{reg.name}</TableCell>
                    <TableCell>{reg.email}</TableCell>
                    <TableCell>{reg.phone}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(reg.createdAt!), "MMM d, HH:mm")}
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
