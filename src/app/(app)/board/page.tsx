"use client"

import React from 'react';
import { useTasks } from '@/context/task-context';
import type { TaskStatus } from '@/lib/types';
import { TaskCard } from '@/components/task-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const statusMap: Record<TaskStatus, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

const statusOrder: TaskStatus[] = ['todo', 'in-progress', 'done'];

export default function BoardPage() {
  const { tasks, updateTaskStatus } = useTasks();

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStatus(taskId, status);
    }
    (e.currentTarget as HTMLDivElement).classList.remove('border-primary');
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLDivElement).classList.add('border-primary');
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
     (e.currentTarget as HTMLDivElement).classList.remove('border-primary');
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline mb-6">
        Task Board
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {statusOrder.map((status) => (
          <Card 
            key={status} 
            className="border-2 border-dashed border-transparent transition-colors duration-300"
            onDrop={(e) => handleDrop(e, status)}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
          >
            <CardHeader>
              <CardTitle className="font-headline">{statusMap[status]}</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[200px]">
              {tasks
                .filter((task) => task.status === status)
                .map((task) => (
                  <TaskCard key={task.id} task={task} onDragStart={handleDragStart} />
                ))}
                {tasks.filter((task) => task.status === status).length === 0 && (
                    <div className="text-center text-muted-foreground pt-10">Drop tasks here</div>
                )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
