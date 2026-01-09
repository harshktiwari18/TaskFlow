"use client"

import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { initialTasks } from '@/lib/data';
import type { Task, TaskPriority, TaskStatus } from '@/lib/types';
import { prioritizeTasks, type PrioritizeTasksInput } from '@/ai/flows/intelligent-task-prioritization';
import { useToast } from '@/hooks/use-toast';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'status'>) => void;
  updateTask: (taskId: string, updatedTask: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  getTaskById: (taskId: string) => Task | undefined;
  isLoadingAiSuggestion: boolean;
  runTaskPrioritization: () => Promise<void>;
  clearAiSuggestion: (taskId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};

const isServer = typeof window === 'undefined';

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (isServer) return initialTasks;
    try {
      const item = window.localStorage.getItem('tasks');
      return item ? JSON.parse(item) : initialTasks;
    } catch (error) {
      console.error(error);
      return initialTasks;
    }
  });

  const [isLoadingAiSuggestion, setIsLoadingAiSuggestion] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isServer) return;
    try {
      window.localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
      console.error(error);
    }
  }, [tasks]);
  
  const addTask = (task: Omit<Task, 'id' | 'status'>) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      status: 'todo',
    };
    setTasks(prev => [...prev, newTask]);
  };

  const updateTask = (taskId: string, updatedTask: Partial<Task>) => {
    setTasks(prev =>
      prev.map(task => (task.id === taskId ? { ...task, ...updatedTask } : task))
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    updateTask(taskId, { status });
  };
  
  const getTaskById = (taskId: string) => {
    return tasks.find(task => task.id === taskId);
  };

  const clearAiSuggestion = (taskId: string) => {
    updateTask(taskId, { suggestedPriority: undefined, suggestionReason: undefined });
  };

  const runTaskPrioritization = async () => {
    setIsLoadingAiSuggestion(true);
    try {
        const input: PrioritizeTasksInput = {
            tasks: tasks.map(task => ({
                ...task,
                dueDate: task.dueDate || new Date().toISOString(),
                description: task.description || '',
            }))
        };

        const suggestions = await prioritizeTasks(input);
        
        const updatedTasks = tasks.map(task => {
            const suggestion = suggestions.find(s => s.id === task.id);
            if (suggestion && suggestion.priority !== task.priority) {
                return { 
                    ...task, 
                    suggestedPriority: suggestion.priority as TaskPriority,
                    suggestionReason: suggestion.reason 
                };
            }
            return { ...task, suggestedPriority: undefined, suggestionReason: undefined };
        });

        setTasks(updatedTasks);

        toast({
            title: "AI Suggestions Ready",
            description: "New task priorities have been suggested by AI.",
        });

    } catch (error) {
        console.error("AI prioritization failed:", error);
        toast({
            variant: "destructive",
            title: "AI Error",
            description: "Could not get AI suggestions. Please try again later.",
        });
    } finally {
        setIsLoadingAiSuggestion(false);
    }
  };

  const value = {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getTaskById,
    isLoadingAiSuggestion,
    runTaskPrioritization,
    clearAiSuggestion,
    searchQuery,
    setSearchQuery,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
