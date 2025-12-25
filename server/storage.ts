import { db } from "./db";
import {
  events, registrations,
  type Event, type InsertEvent, type Registration, type InsertRegistration
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Events
  getEvents(): Promise<(Event & { registeredCount: number })[]>;
  getEvent(id: number): Promise<(Event & { registrations: Registration[] }) | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: number): Promise<void>;

  // Registrations
  createRegistration(registration: InsertRegistration & { eventId: number }): Promise<Registration>;
  getRegistrationByRef(ref: string): Promise<Registration | undefined>;
  deleteRegistration(ref: string): Promise<void>;
  checkDuplicateRegistration(eventId: number, email: string): Promise<boolean>;
  getRegistrationsByEventId(eventId: number): Promise<Registration[]>;
}

export class DatabaseStorage implements IStorage {
  async getEvents(): Promise<(Event & { registeredCount: number })[]> {
    const result = await db.query.events.findMany({
      with: {
        registrations: true
      },
      orderBy: (events, { asc }) => [asc(events.date)]
    });

    return result.map(event => ({
      ...event,
      registeredCount: event.registrations.length
    }));
  }

  async getEvent(id: number): Promise<(Event & { registrations: Registration[] }) | undefined> {
    return await db.query.events.findFirst({
      where: eq(events.id, id),
      with: {
        registrations: true
      }
    });
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updated] = await db.update(events)
      .set(updates)
      .where(eq(events.id, id))
      .returning();
    return updated;
  }

  async deleteEvent(id: number): Promise<void> {
    await db.delete(registrations).where(eq(registrations.eventId, id));
    await db.delete(events).where(eq(events.id, id));
  }

  async createRegistration(insertReg: InsertRegistration & { eventId: number }): Promise<Registration> {
    const bookingRef = randomUUID().replace(/-/g, '').substring(0, 8).toUpperCase();
    
    const [reg] = await db.insert(registrations).values({
      ...insertReg,
      bookingRef
    }).returning();
    return reg;
  }

  async getRegistrationByRef(ref: string): Promise<Registration | undefined> {
    return await db.query.registrations.findFirst({
      where: eq(registrations.bookingRef, ref)
    });
  }

  async deleteRegistration(ref: string): Promise<void> {
    await db.delete(registrations).where(eq(registrations.bookingRef, ref));
  }

  async checkDuplicateRegistration(eventId: number, email: string): Promise<boolean> {
    const existing = await db.query.registrations.findFirst({
      where: (regs, { and, eq }) => and(
        eq(regs.eventId, eventId),
        eq(regs.email, email)
      )
    });
    return !!existing;
  }

  async getRegistrationsByEventId(eventId: number): Promise<Registration[]> {
    return await db.query.registrations.findMany({
      where: eq(registrations.eventId, eventId),
      orderBy: (regs, { desc }) => [desc(regs.createdAt)]
    });
  }
}

export const storage = new DatabaseStorage();
