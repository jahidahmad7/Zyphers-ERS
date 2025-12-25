import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertRegistrationSchema, type Event } from "@shared/schema";
import { useCreateRegistration } from "@/hooks/use-registrations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface RegistrationModalProps {
  event: Event;
  disabled?: boolean;
}

const formSchema = insertRegistrationSchema.pick({
  name: true,
  email: true,
  phone: true,
});

type FormValues = z.infer<typeof formSchema>;

// Get autofill data from localStorage
function getAutofillData(): Partial<FormValues> {
  try {
    const stored = localStorage.getItem("registrationAutofill");
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

// Save autofill data to localStorage
function saveAutofillData(data: FormValues) {
  try {
    localStorage.setItem("registrationAutofill", JSON.stringify(data));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export function RegistrationModal({ event, disabled }: RegistrationModalProps) {
  const [open, setOpen] = useState(false);
  const [successData, setSuccessData] = useState<{ bookingRef: string } | null>(null);
  const autofillData = getAutofillData();
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: autofillData,
  });

  const mutation = useCreateRegistration();

  const onSubmit = (data: FormValues) => {
    saveAutofillData(data);
    mutation.mutate(
      { ...data, eventId: event.id },
      {
        onSuccess: (response) => {
          setSuccessData({ bookingRef: response.bookingRef });
          reset();
        },
      }
    );
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setTimeout(() => setSuccessData(null), 300); // Reset after close animation
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button 
          className="w-full font-semibold shadow-lg shadow-primary/20" 
          disabled={disabled}
        >
          {disabled ? "Sold Out" : "Register Now"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md overflow-hidden">
        <AnimatePresence mode="wait">
          {!successData ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <DialogHeader>
                <DialogTitle className="text-2xl font-display text-primary">Register for Event</DialogTitle>
                <DialogDescription>
                  Book your spot for <span className="font-semibold text-foreground">{event.name}</span>.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="John Doe" 
                    {...register("name")} 
                    className="focus:ring-2 focus:ring-primary/20"
                  />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="john@example.com" 
                    {...register("email")} 
                  />
                  {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="+1 (555) 000-0000" 
                    {...register("phone")} 
                  />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                </div>

                <DialogFooter className="mt-6">
                  <Button type="submit" className="w-full" disabled={mutation.isPending}>
                    {mutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Confirm Registration
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center text-center py-6 space-y-4"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <DialogTitle className="text-2xl font-display text-green-700">You're In!</DialogTitle>
              <DialogDescription className="text-center max-w-xs">
                Your spot has been reserved successfully.
              </DialogDescription>
              
              <div className="w-full bg-muted p-4 rounded-lg border border-border mt-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Booking Reference</p>
                <p className="text-xl font-mono font-bold text-foreground select-all">{successData.bookingRef}</p>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Please save your booking reference number. You'll need it if you wish to cancel later.
              </p>

              <Button onClick={() => setOpen(false)} className="w-full mt-4" variant="outline">
                Close
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
