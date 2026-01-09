"use client"

import React, { useMemo, useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { useTasks } from '@/context/task-context';
import { isSameDay, parseISO } from 'date-fns';
import { TaskCard } from '@/components/task-card';
import { Card, CardContent } from '@/components/ui/card';

export default function CalendarPage() {
  const { tasks } = useTasks();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const tasksWithDates = useMemo(() => tasks.filter(task => !!task.dueDate), [tasks]);

  const modifiers = {
    hasTask: tasksWithDates.map(task => parseISO(task.dueDate!))
  };

  const modifiersStyles = {
    hasTask: {
      border: '2px solid hsl(var(--primary))',
      borderRadius: '9999px'
    }
  };

  const tasksForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return tasks.filter(task => task.dueDate && isSameDay(parseISO(task.dueDate), selectedDate));
  }, [tasks, selectedDate]);

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline mb-6">
          Calendar
        </h1>
        <Card>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md"
            modifiers={modifiers}
            modifiersStyles={modifiersStyles}
          />
        </Card>
      </div>

      <div>
         <h2 className="text-2xl font-bold tracking-tight font-headline mb-6">
          {selectedDate ? `Tasks for ${selectedDate.toLocaleDateString()}` : 'Select a date'}
        </h2>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            {tasksForSelectedDate.length > 0 ? (
                tasksForSelectedDate.map(task => <TaskCard key={task.id} task={task} />)
            ) : (
                <Card className="flex items-center justify-center h-48">
                    <CardContent className="text-center text-muted-foreground p-6">
                        <h3 className="text-lg font-semibold">No tasks for this day</h3>
                        <p>Enjoy your day off!</p>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
