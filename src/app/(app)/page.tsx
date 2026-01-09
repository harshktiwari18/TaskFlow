"use client"

import React, { useState, useMemo } from 'react';
import { useTasks } from '@/context/task-context';
import { TaskCard } from '@/components/task-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TaskPriority, TaskStatus, TaskCategory } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';

export default function TaskListPage() {
  const { tasks, searchQuery } = useTasks();
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>('all');

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
      const statusMatch = statusFilter === 'all' || task.status === statusFilter;
      const categoryMatch = categoryFilter === 'all' || task.category === categoryFilter;
      
      const searchMatch = searchQuery.trim() === '' ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      return priorityMatch && statusMatch && categoryMatch && searchMatch;
    });
  }, [tasks, priorityFilter, statusFilter, categoryFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <h1 className="text-3xl font-bold tracking-tight font-headline flex-1">
          All Tasks
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TaskStatus | 'all')}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as TaskPriority | 'all')}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as TaskCategory | 'all')}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="work">Work</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="health">Health</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {filteredTasks.length > 0 ? (
        <motion.div layout className="space-y-4">
          <AnimatePresence>
            {filteredTasks.map(task => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <TaskCard task={task} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <Card className="flex items-center justify-center h-64">
            <CardContent className="text-center text-muted-foreground p-6">
                <h3 className="text-lg font-semibold">No tasks found</h3>
                <p>Try adjusting your filters or creating a new task.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
