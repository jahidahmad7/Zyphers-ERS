import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

function generateCSV(registrations: any[], eventName: string): string {
  const headers = ["Name", "Email", "Phone", "Booking Reference", "Registration Date"];
  const rows = registrations.map(reg => [
    reg.name,
    reg.email,
    reg.phone,
    reg.bookingRef,
    new Date(reg.createdAt).toLocaleString()
  ]);
  
  const csv = [
    `Event: ${eventName}`,
    `Export Date: ${new Date().toLocaleString()}`,
    "",
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
  ].join("\n");
  
  return csv;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // -- Events --
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get(api.events.get.path, async (req, res) => {
    const event = await storage.getEvent(Number(req.params.id));
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.put(api.events.update.path, async (req, res) => {
    try {
      const input = api.events.update.input.parse(req.body);
      const event = await storage.updateEvent(Number(req.params.id), input);
      if (!event) return res.status(404).json({ message: 'Event not found' });
      res.json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.delete(api.events.delete.path, async (req, res) => {
    await storage.deleteEvent(Number(req.params.id));
    res.status(204).send();
  });

  // -- Registrations --
  app.post(api.registrations.create.path, async (req, res) => {
    try {
      const input = api.registrations.create.input.parse(req.body);
      const event = await storage.getEvent(input.eventId);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      // Check capacity
      if (event.registrations.length >= event.capacity) {
        return res.status(400).json({ message: "Event is full" });
      }

      // Check duplicate
      const isDuplicate = await storage.checkDuplicateRegistration(input.eventId, input.email);
      if (isDuplicate) {
        return res.status(400).json({ message: "Email already registered for this event" });
      }

      const reg = await storage.createRegistration(input);
      res.status(201).json(reg);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.registrations.cancel.path, async (req, res) => {
    try {
      const { bookingRef } = api.registrations.cancel.input.parse(req.body);
      const reg = await storage.getRegistrationByRef(bookingRef);
      if (!reg) {
        return res.status(404).json({ message: "Booking reference not found" });
      }
      
      await storage.deleteRegistration(bookingRef);
      res.json({ message: "Registration cancelled successfully" });
    } catch (err) {
       res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.registrations.list.path, async (req, res) => {
      const event = await storage.getEvent(Number(req.params.id));
      if (!event) return res.status(404).json({ message: "Event not found" });
      res.json(event.registrations);
  });

  // -- CSV Export --
  app.get(api.registrations.export.path, async (req, res) => {
    try {
      const event = await storage.getEvent(Number(req.params.id));
      if (!event) return res.status(404).json({ message: "Event not found" });

      const csv = generateCSV(event.registrations, event.name);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="attendees-${event.id}.csv"`);
      res.send(csv);
    } catch (err) {
      res.status(500).json({ message: "Error generating CSV" });
    }
  });

  // -- Admin Auth --
  app.post(api.admin.login.path, async (req, res) => {
      const { username, password } = req.body;
      if (username === "admin" && password === "admin123") {
          res.json({ success: true });
      } else {
          res.status(401).json({ message: "Invalid credentials" });
      }
  });

  // Seed Data
  if ((await storage.getEvents()).length === 0) {
      await storage.createEvent({
          name: "Annual Tech Conference",
          date: "2025-06-15",
          time: "09:00",
          location: "Convention Center, Hall A",
          description: "Join us for our annual tech conference featuring keynote speakers from industry leaders.",
          category: "seminar",
          capacity: 100
      });
      await storage.createEvent({
          name: "Python Workshop",
          date: "2025-07-20",
          time: "14:00",
          location: "Room 304",
          description: "Hands-on workshop to learn Python programming basics and best practices.",
          category: "workshop",
          capacity: 30
      });
       await storage.createEvent({
          name: "Networking Mixer",
          date: "2025-08-05",
          time: "18:00",
          location: "Rooftop Lounge",
          description: "Casual networking event to meet professionals and make connections.",
          category: "social",
          capacity: 50
      });
  }

  return httpServer;
}
