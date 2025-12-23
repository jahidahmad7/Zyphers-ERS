import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCancelBooking } from "@/hooks/use-registrations";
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
import { Loader2, XCircle } from "lucide-react";

const formSchema = z.object({
  bookingRef: z.string().min(1, "Booking reference is required"),
});

type FormValues = z.infer<typeof formSchema>;

export function CancelBookingModal() {
  const [open, setOpen] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useCancelBooking();

  const onSubmit = (data: FormValues) => {
    mutation.mutate(data.bookingRef, {
      onSuccess: () => {
        setOpen(false);
        reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/20">
          Cancel Booking
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-destructive mb-2">
            <XCircle className="w-6 h-6" />
            <DialogTitle className="text-xl">Cancel Registration</DialogTitle>
          </div>
          <DialogDescription>
            Enter your booking reference number to cancel your registration. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="bookingRef">Booking Reference</Label>
            <Input 
              id="bookingRef" 
              placeholder="e.g. REF-123456" 
              {...register("bookingRef")} 
              className="font-mono uppercase"
            />
            {errors.bookingRef && <p className="text-sm text-destructive">{errors.bookingRef.message}</p>}
          </div>

          <DialogFooter className="mt-4">
            <Button 
              type="submit" 
              variant="destructive" 
              className="w-full" 
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Confirm Cancellation"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
