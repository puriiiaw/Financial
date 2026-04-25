"use client";

import { Calendar, dateFnsLocalizer, type Event } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enCA } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { buildCalendarSummary } from "@/lib/finance";
import { formatCurrency } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

const locales = {
  "en-CA": enCA,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export function CalendarView() {
  const { data, toggleCalendarEventStatus, toggleRecurringItem } = useFinance();
  const events: Event[] = data.calendarEvents.map((item) => ({
    title: `${item.title} • ${formatCurrency(item.amount)}`,
    start: new Date(item.dueDate),
    end: new Date(item.dueDate),
    allDay: true,
  }));
  const summary = buildCalendarSummary(data.calendarEvents);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Calendar"
        description="Recurring bills, salaries, subscriptions, reminders, and paid status tracking."
      />

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden p-5">
          <CardHeader>
            <div>
              <CardTitle>{data.monthlyBudget.monthLabel}</CardTitle>
              <CardDescription>Calendar view for reminders and scheduled money movement.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[640px] overflow-hidden rounded-[24px] bg-white p-2">
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: "100%" }}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Quick View</CardTitle>
                <CardDescription>Near-term commitments and unpaid reminders.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Next 7 days</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {formatCurrency(summary.next7Days)}
                </p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-4">
                <p className="text-sm text-rose-600">Outstanding</p>
                <p className="mt-1 text-2xl font-semibold text-rose-700">{summary.outstanding} bills</p>
              </div>
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>Mark items paid or skipped from the shared calendar.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.calendarEvents.map((event) => (
                <div key={event.id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{event.title}</p>
                      <p className="text-sm text-slate-500">{event.dueDate}</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => toggleCalendarEventStatus(event.id)}>
                      Mark {event.status === "paid" ? "Unpaid" : "Paid"}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Recurring Controls</CardTitle>
                <CardDescription>Pause or resume repeating items without deleting history.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.recurringItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-500">{item.frequency}</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => toggleRecurringItem(item.id)}>
                    {item.status === "active" ? "Pause" : "Resume"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
