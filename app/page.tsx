"use client";

import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Board, { Ticket } from "./components/Board";
import NewModal from "./components/NewModal";
import CreateNewTaskModal, { NewTaskData, SubTask } from "./components/CreateNewTaskModal";
import { assignees } from "./data/boardData";
import { useColumns, useCreateTicket } from "./hooks/useBoard";

type ViewMode = "cards" | "board";

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  
  // Use TanStack Query to fetch columns
  const { data: columns = [], isLoading } = useColumns();
  const createTicketMutation = useCreateTicket();

  // Get available statuses from columns
  const availableStatuses = columns.map(col => col.title);

  // Handle Escape key to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isCreateTaskModalOpen) {
          setIsCreateTaskModalOpen(false);
        } else if (isNewModalOpen) {
          setIsNewModalOpen(false);
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isNewModalOpen, isCreateTaskModalOpen]);

  const handleOpenCreateTask = () => {
    setIsNewModalOpen(false);
    setIsCreateTaskModalOpen(true);
  };

  const handleBackToNewModal = () => {
    setIsCreateTaskModalOpen(false);
    setIsNewModalOpen(true);
  };

  const handleCreateTask = (taskData: NewTaskData) => {
    const parentTicketId = `ticket-${Date.now()}`;
    const subTicketIds = taskData.subTasks.map(st => st.id);
    
    // Convert collaborators to ticket assignees format
    const ticketAssignees = taskData.collaborators.length > 0 
      ? taskData.collaborators.map(c => ({
          id: c.id,
          initials: c.initials,
          name: c.name,
          color: c.color,
          comments: c.comments || 0,
        }))
      : [assignees.john]; // Default to John if no collaborators selected
    
    // Create the parent ticket
    const parentTicket: Ticket = {
      id: parentTicketId,
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority as "low" | "medium" | "high" | "urgent",
      status: "To Do", // Parent always starts in To Do
      progress: calculateProgress(taskData.subTasks),
      checklist: taskData.subTasks.map(st => ({
        id: st.id,
        name: st.name,
        completed: st.status === "Done",
      })),
      assignees: ticketAssignees,
      subTicketIds: subTicketIds.length > 0 ? subTicketIds : undefined,
      epicId: taskData.epicId || undefined,
    };

    // Create subtasks as separate tickets
    const subTickets: Ticket[] = taskData.subTasks.map(st => ({
      id: st.id,
      title: st.name,
      description: `Subtask of: ${taskData.title}`,
      priority: taskData.priority as "low" | "medium" | "high" | "urgent",
      status: st.status,
      progress: st.status === "Done" ? 100 : 0,
      checklist: [],
      assignees: ticketAssignees, // Same assignees as parent
      parentId: parentTicketId,
      epicId: taskData.epicId || undefined,
    }));

    // Use TanStack Query mutation to create ticket
    createTicketMutation.mutate(
      { ticket: parentTicket, subTickets },
      {
        onSuccess: () => {
          setIsCreateTaskModalOpen(false);
        },
        onError: (error) => {
          console.error("Failed to create task:", error);
        },
      }
    );
  };

  // Calculate progress based on subtask completion
  const calculateProgress = (subTasks: SubTask[]): number => {
    if (subTasks.length === 0) return 0;
    const completed = subTasks.filter(st => st.status === "Done").length;
    return Math.round((completed / subTasks.length) * 100);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
              <p className="text-sm text-gray-500">Manage and track your project tasks</p>
            </div>
            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("cards")}
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === "cards"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                  </svg>
                  Cards
                </button>
                <button
                  onClick={() => setViewMode("board")}
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === "board"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125Z" />
                  </svg>
                  Board
                </button>
              </div>

              <div className="w-px h-6 bg-gray-200" />

              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
                </svg>
                Sort
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
                Filter
              </button>
              <button 
                onClick={() => setIsNewModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                New Task
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-6 bg-linear-to-br from-slate-100 via-gray-100 to-slate-50">
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <p className="text-gray-500 col-span-full text-center py-12">
                Cards view coming soon...
              </p>
            </div>
          ) : (
            <Board />
          )}
        </div>
      </main>

      {/* New Modal (Options Grid) */}
      <NewModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreateTask={handleOpenCreateTask}
      />

      {/* Create New Task Modal */}
      <CreateNewTaskModal
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        onBack={handleBackToNewModal}
        onCreateTask={handleCreateTask}
        availableStatuses={availableStatuses}
      />
    </div>
  );
}
