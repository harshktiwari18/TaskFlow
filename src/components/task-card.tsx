"use client"

import type { Task, TaskPriority } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MoreVertical, Calendar as CalendarIcon, Check, X, Lightbulb } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useTasks } from '@/context/task-context';
import { format } from 'date-fns';
import { TaskForm } from './task-form';
import React from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface TaskCardProps {
  task: Task;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
}

const priorityClasses: Record<TaskPriority, string> = {
  high: 'bg-destructive/20 text-destructive border-destructive/30',
  medium: 'bg-chart-4/20 text-chart-4 border-chart-4/30',
  low: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
};

export function TaskCard({ task, onDragStart }: TaskCardProps) {
  const { deleteTask, updateTask, clearAiSuggestion } = useTasks();
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);

  const handleAcceptSuggestion = () => {
    if (task.suggestedPriority) {
      updateTask(task.id, { priority: task.suggestedPriority, suggestedPriority: undefined, suggestionReason: undefined });
    }
  };

  const handleDeclineSuggestion = () => {
    clearAiSuggestion(task.id);
  };

  return (
    <Card
      draggable
      onDragStart={(e) => onDragStart?.(e, task.id)}
      className="mb-4 transition-all hover:shadow-md"
    >
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
           <CardTitle className="text-lg font-medium">{task.title}</CardTitle>
          {task.description && (
            <CardDescription>{task.description}</CardDescription>
          )}
        </div>
        <TaskForm task={task} open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setIsEditDialogOpen(true)}>Edit</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => deleteTask(task.id)} className="text-red-600">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TaskForm>
      </CardHeader>
      <CardContent>
        {task.suggestedPriority && task.suggestedPriority !== task.priority && (
          <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-4 p-3 rounded-md bg-accent/50 border border-accent flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-accent-foreground/80" />
                  <span className="text-accent-foreground/90">
                    AI suggests changing priority to <Badge className={priorityClasses[task.suggestedPriority]}>{task.suggestedPriority}</Badge>
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleAcceptSuggestion}>
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleDeclineSuggestion}>
                    <X className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{task.suggestionReason}</p>
            </TooltipContent>
          </Tooltip>
          </TooltipProvider>
        )}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
             <Badge className={priorityClasses[task.priority]}>{task.priority}</Badge>
             <Badge variant="outline">{task.category}</Badge>
            {task.dueDate && (
              <span className="flex items-center gap-1">
                <CalendarIcon className="h-4 w-4" />
                {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
          </div>
          <div className="flex gap-1">
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
