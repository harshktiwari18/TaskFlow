"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarDays,
  LayoutDashboard,
  ListTodo,
  Rocket,
  Search,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { TaskProvider, useTasks } from "@/context/task-context"
import { TaskForm } from "@/components/task-form"

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { runTaskPrioritization, isLoadingAiSuggestion, searchQuery, setSearchQuery } = useTasks()

  const navItems = [
    { href: "/", icon: ListTodo, label: "Tasks" },
    { href: "/board", icon: LayoutDashboard, label: "Board" },
    { href: "/calendar", icon: CalendarDays, label: "Calendar" },
  ]

  return (
    <SidebarProvider>
      <Sidebar side="left" collapsible="icon" variant="sidebar">
        <SidebarHeader>
          <div className="flex w-full items-center justify-between p-2">
            <h1 className="font-headline text-2xl font-bold text-primary">
              TaskFlow
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} className="w-full">
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Button
            onClick={runTaskPrioritization}
            disabled={isLoadingAiSuggestion}
            className="w-full justify-start"
            variant="ghost"
          >
            <Rocket className="mr-2" />
            <span>{isLoadingAiSuggestion ? "Thinking..." : "Suggest Priorities"}</span>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks by title, description, or tag..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <TaskForm>
              <Button>Add Task</Button>
            </TaskForm>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TaskProvider>
      <AppLayoutContent>{children}</AppLayoutContent>
    </TaskProvider>
  )
}
