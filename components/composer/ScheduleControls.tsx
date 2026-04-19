"use client";

import { useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon, Clock3 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

interface ScheduleControlsProps {
  scheduleMode: "now" | "schedule";
  setScheduleMode: (mode: "now" | "schedule") => void;
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  time: string;
  setTime: (time: string) => void;
  timezone: string;
  onTimezoneDetected: (timezone: string) => void;
}

export function ScheduleControls({
  scheduleMode,
  setScheduleMode,
  date,
  setDate,
  time,
  setTime,
  timezone,
  onTimezoneDetected,
}: ScheduleControlsProps) {
  useEffect(() => {
    onTimezoneDetected(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  }, [onTimezoneDetected]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Schedule</h2>
          <p className="text-sm text-muted-foreground">Switch between immediate publishing and a timed release.</p>
        </div>
        <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
          Timezone: {timezone}
        </span>
      </div>

      <RadioGroup
        value={scheduleMode}
        onValueChange={(value) => setScheduleMode(value as "now" | "schedule")}
        className="grid gap-3 md:grid-cols-2"
      >
        {[
          { value: "now", label: "Publish now", copy: "Send the post to the queue immediately." },
          { value: "schedule", label: "Schedule", copy: "Pick a future date and time for publishing." },
        ].map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
              scheduleMode === option.value ? "border-primary bg-primary/5" : "border-border hover:bg-accent/30"
            )}
          >
            <RadioGroupItem value={option.value} id={option.value} className="mt-0.5" />
            <div className="space-y-1">
              <Label htmlFor={option.value} className="cursor-pointer font-medium">
                {option.label}
              </Label>
              <p className="text-sm text-muted-foreground">{option.copy}</p>
            </div>
          </label>
        ))}
      </RadioGroup>

      {scheduleMode === "schedule" && (
        <div className="grid gap-4 rounded-3xl border bg-card p-4 md:grid-cols-[1fr_220px]">
          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger>
                <span
                  className={buttonVariants({
                    variant: "outline",
                    className: cn("w-full justify-start", !date && "text-muted-foreground"),
                  })}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {date ? format(date, "PPP") : "Pick a date"}
                </span>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(currentDate) => currentDate < new Date(new Date().setHours(0, 0, 0, 0))}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Time</Label>
            <div className="relative">
              <Clock3 className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="pl-9" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
