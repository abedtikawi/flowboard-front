"use client";

import { useState, useId, useMemo, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CardModal, { CardData, ChecklistItem } from "./CardModal";
import Card, { priorityColors, colorMap } from "./Card";
import AddSubtaskModal from "./AddSubtaskModal";
import { getEpicById } from "../data/boardData";
import {
  useColumns,
  useUpdateTicketStatus,
  useUpdateTicketPriority,
  useUpdateTicketDescription,
  useUpdateTicketTitle,
  useUpdateSubtaskStatus,
  useUpdateSubtaskPriority,
  useUpdateSubtaskDescription,
  useUpdateSubtaskTitle,
  useAddSubtask,
  useReorderTickets,
} from "../hooks/useBoard";

// Types
export interface Epic {
  id: string;
  title: string;
  color: string;
}

export interface Ticket {
  id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: string;
  progress: number;
  checklist: ChecklistItem[];
  assignees: { id: string; initials: string; name: string; color: "purple" | "blue" | "emerald"; comments: number }[];
  tags?: string[];
  dueDate?: string;
  parentId?: string; // ID of parent ticket if this is a subticket
  subTicketIds?: string[]; // IDs of child tickets
  epicId?: string; // ID of the epic this ticket belongs to
}

export interface Column {
  id: string;
  title: string;
  color: string;
  tickets: Ticket[];
}

// Board no longer needs props - it uses TanStack Query internally

// priorityColors and colorMap are imported from Card.tsx

// Sortable Ticket Card - Wrapper that uses Card component
const SortableTicketCard = memo(function SortableTicketCard({ 
  ticket, 
  onOpenModal,
  isExpanded,
  onToggleExpand,
  isDragging: isGlobalDragging,
  onChecklistReorder,
  onOpenAddSubtask,
}: { 
  ticket: Ticket; 
  onOpenModal: (ticket: Ticket, item: ChecklistItem | null) => void;
  isExpanded: boolean;
  onToggleExpand: (ticketId: string) => void;
  isDragging?: boolean;
  onChecklistReorder?: (ticketId: string, newChecklist: ChecklistItem[]) => void;
  onOpenAddSubtask: (ticket: Ticket) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: ticket.id,
    data: { ticket, type: "ticket" },
    disabled: isExpanded,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  const handleOpenAddSubtask = useCallback(() => {
    onOpenAddSubtask(ticket);
  }, [ticket, onOpenAddSubtask]);

  return (
    <Card
      ticket={ticket}
      isExpanded={isExpanded}
      isDragging={isDragging || isGlobalDragging}
      onToggleExpand={onToggleExpand}
      onOpenModal={onOpenModal}
      onChecklistReorder={onChecklistReorder}
      onOpenAddSubtask={handleOpenAddSubtask}
      dragRef={setNodeRef}
      dragStyle={style}
      dragAttributes={isExpanded ? undefined : (attributes as unknown as Record<string, unknown>)}
      dragListeners={isExpanded ? undefined : (listeners as unknown as Record<string, unknown>)}
    />
  );
}, (prevProps, nextProps) => {
  // Custom comparison for better performance
  return (
    prevProps.ticket.id === nextProps.ticket.id &&
    prevProps.ticket.status === nextProps.ticket.status &&
    prevProps.ticket.priority === nextProps.ticket.priority &&
    prevProps.ticket.title === nextProps.ticket.title &&
    prevProps.ticket.description === nextProps.ticket.description &&
    prevProps.ticket.progress === nextProps.ticket.progress &&
    prevProps.ticket.checklist.length === nextProps.ticket.checklist.length &&
    prevProps.isExpanded === nextProps.isExpanded &&
    prevProps.isDragging === nextProps.isDragging
  );
});

// Drag Overlay Card (simplified version shown while dragging)
const DragOverlayCard = memo(function DragOverlayCard({ ticket }: { ticket: Ticket }) {
  const priorityStyle = priorityColors[ticket.priority];
  const completedCount = ticket.checklist.filter((item) => item.completed).length;
  const epic = ticket.epicId ? getEpicById(ticket.epicId) : undefined;

  return (
    <div className="bg-white rounded-xl p-4 pb-3 w-[296px] h-[110px] border-2 border-indigo-400 shadow-2xl cursor-grabbing relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-100 rounded-b-xl overflow-hidden">
        <div className="h-full bg-linear-to-r from-emerald-400 to-emerald-500" style={{ width: `${ticket.progress}%` }} />
      </div>
      {/* Title Row */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-sm font-semibold text-gray-800 truncate flex-1">{ticket.title}</span>
        <span className="text-[11px] text-gray-400 font-medium shrink-0 bg-gray-50 px-1.5 py-0.5 rounded">{completedCount}/{ticket.checklist.length}</span>
      </div>
      {/* Epic Badge */}
      {epic && (
        <div className="flex items-center gap-1.5 mb-2">
          <div className={`size-2 rounded-full ${epic.color}`} />
          <span className="text-[11px] font-medium text-gray-500 truncate">
            {epic.title}
          </span>
        </div>
      )}
      {/* Priority */}
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${priorityStyle.bg}`}>
          <span className={`text-xs font-medium ${priorityStyle.text}`}>
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
        </div>
      </div>
    </div>
  );
});

// Droppable Column with Sortable Context
const DroppableColumn = memo(function DroppableColumn({ 
  column, 
  onAddTicket,
  onOpenModal,
  expandedTicketId,
  onToggleExpand,
  activeId,
  onChecklistReorder,
  onOpenAddSubtask,
}: { 
  column: Column; 
  onAddTicket?: () => void;
  onOpenModal: (ticket: Ticket, item: ChecklistItem | null) => void;
  expandedTicketId: string | null;
  onToggleExpand: (ticketId: string) => void;
  activeId: string | null;
  onChecklistReorder: (ticketId: string, newChecklist: ChecklistItem[]) => void;
  onOpenAddSubtask: (ticket: Ticket) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { column, type: "column" },
  });

  const ticketIds = useMemo(() => column.tickets.map(t => t.id), [column.tickets]);

  return (
    <div className="flex flex-col min-w-[320px] max-w-[320px] group">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={`size-2.5 rounded-full ${column.color}`} />
          <h3 className="text-sm font-semibold text-gray-800">{column.title}</h3>
          <span className="text-[11px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
            {column.tickets.length}
          </span>
        </div>
        <button className="size-6 rounded-md hover:bg-gray-200 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3.5 text-gray-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        className={`flex-1 rounded-xl p-2.5 space-y-2.5 min-h-[400px] transition-all duration-200 ${
          isOver && activeId && !ticketIds.includes(activeId) 
            ? "bg-indigo-100/70 ring-2 ring-indigo-300 ring-dashed scale-[1.01]" 
            : "bg-gray-200/60"
        }`}
      >
        <SortableContext items={ticketIds} strategy={verticalListSortingStrategy}>
          <AnimatePresence mode="popLayout">
            {column.tickets.map((ticket) => (
              <SortableTicketCard 
                key={ticket.id} 
                ticket={ticket} 
                onOpenModal={onOpenModal}
                isExpanded={expandedTicketId === ticket.id}
                onToggleExpand={onToggleExpand}
                isDragging={activeId === ticket.id}
                onChecklistReorder={onChecklistReorder}
                onOpenAddSubtask={onOpenAddSubtask}
              />
            ))}
          </AnimatePresence>
        </SortableContext>

        {/* Empty State */}
        {column.tickets.length === 0 && (
          <div className={`flex flex-col items-center justify-center py-8 ${isOver ? "text-indigo-400" : "text-gray-300"}`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" stroke="currentColor" className="size-10 mb-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
            <p className="text-xs text-gray-400">{isOver ? "Drop here" : "No tasks"}</p>
          </div>
        )}

        {/* Add Task Button */}
        <button
          onClick={onAddTicket}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add task
        </button>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for better performance
  return (
    prevProps.column.id === nextProps.column.id &&
    prevProps.column.tickets.length === nextProps.column.tickets.length &&
    prevProps.expandedTicketId === nextProps.expandedTicketId &&
    prevProps.activeId === nextProps.activeId
  );
});

// Find which column contains a ticket
function findColumnByTicketId(columns: Column[], ticketId: string): Column | undefined {
  return columns.find((col: Column) => col.tickets.some((t: Ticket) => t.id === ticketId));
}

export default function Board() {
  const dndId = useId();
  
  // Use TanStack Query to fetch columns
  const { data: columns = [] } = useColumns();
  
  // Mutations
  const updateTicketStatusMutation = useUpdateTicketStatus();
  const updateTicketPriorityMutation = useUpdateTicketPriority();
  const updateTicketDescriptionMutation = useUpdateTicketDescription();
  const updateTicketTitleMutation = useUpdateTicketTitle();
  const updateSubtaskStatusMutation = useUpdateSubtaskStatus();
  const updateSubtaskPriorityMutation = useUpdateSubtaskPriority();
  const updateSubtaskDescriptionMutation = useUpdateSubtaskDescription();
  const updateSubtaskTitleMutation = useUpdateSubtaskTitle();
  const addSubtaskMutation = useAddSubtask();
  const reorderTicketsMutation = useReorderTickets();
  
  // Local UI state
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [isAddSubtaskModalOpen, setIsAddSubtaskModalOpen] = useState(false);
  const [addSubtaskParentTicket, setAddSubtaskParentTicket] = useState<Ticket | null>(null);
  
  // Get current selected ticket from columns (always fresh)
  const selectedTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    for (const col of columns) {
      const ticket = col.tickets.find(t => t.id === selectedTicketId);
      if (ticket) return ticket;
    }
    return null;
  }, [selectedTicketId, columns]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setExpandedTicketId(null);
    
    for (const column of columns) {
      const ticket = column.tickets.find(t => t.id === active.id);
      if (ticket) {
        setActiveTicket(ticket);
        break;
      }
    }
  }, [columns]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveTicket(null);

    if (!over) return;

    const activeTicketId = active.id as string;
    const overId = over.id as string;

    // Find the source column containing the active ticket
    const sourceColumn = findColumnByTicketId(columns, activeTicketId);
    if (!sourceColumn) return;

    const sourceTicket = sourceColumn.tickets.find(t => t.id === activeTicketId);
    if (!sourceTicket) return;

    const overData = over.data.current;

    // Determine target column
    let targetColumn: Column | undefined;
    let targetIndex: number | undefined;

    if (overData?.type === "column") {
      // Dropped directly on a column
      targetColumn = columns.find(col => col.id === overId);
      targetIndex = targetColumn?.tickets.length; // Add to end
    } else if (overData?.type === "ticket") {
      // Dropped on a ticket
      targetColumn = findColumnByTicketId(columns, overId);
      if (targetColumn) {
        targetIndex = targetColumn.tickets.findIndex(t => t.id === overId);
      }
    }

    if (!targetColumn) return;

    // Same column - reorder
    if (sourceColumn.id === targetColumn.id) {
      if (activeTicketId === overId) return; // Dropped on itself
      
      const oldIndex = sourceColumn.tickets.findIndex(t => t.id === activeTicketId);
      const newIndex = targetIndex !== undefined ? targetIndex : sourceColumn.tickets.length;
      
      if (oldIndex === newIndex) return;

      // Use mutation to reorder
      const ticketIds = arrayMove(
        sourceColumn.tickets.map((t: Ticket) => t.id),
        oldIndex,
        newIndex
      ) as string[];
      reorderTicketsMutation.mutate({
        columnId: sourceColumn.id,
        ticketIds,
      });
    } else {
      // Different column - move ticket
      const statusMap: Record<string, string> = {
        "todo": "To Do",
        "in-progress": "In Progress",
        "review": "In Review",
        "done": "Done",
      };

      const newStatus = statusMap[targetColumn.id] || sourceTicket.status;
      
      // Use mutation to update status (which moves the ticket)
      updateTicketStatusMutation.mutate({
        ticketId: activeTicketId,
        newStatus,
      });
    }
  };

  const handleAddColumn = () => {
    // Note: Column management is not yet implemented in the API
    // For now, this is a local-only feature
    if (newColumnTitle.trim()) {
      // This would need to be added to the API layer
      console.warn("Adding columns is not yet supported with TanStack Query");
      setNewColumnTitle("");
      setIsAddingColumn(false);
    }
  };

  const handleToggleExpand = useCallback((ticketId: string) => {
    setExpandedTicketId(prev => prev === ticketId ? null : ticketId);
  }, []);

  const handleOpenModal = useCallback((ticket: Ticket, item: ChecklistItem | null) => {
    setSelectedTicketId(ticket.id);
    setSelectedItem(item || ticket.checklist[0] || null);
    setIsModalOpen(true);
  }, []);

  const handleChecklistReorder = useCallback((ticketId: string, newChecklist: ChecklistItem[]) => {
    // Note: Checklist reordering within a ticket is a local UI operation
    // The actual ticket data structure doesn't change, only the order
    // This could be persisted if needed, but for now it's just visual
    // The checklist order is managed by the Card component
  }, []);

  // Dynamic status options from columns
  const availableStatuses = columns.map(col => ({
    id: col.id,
    title: col.title,
    color: col.color,
  }));

  const handleStatusChange = useCallback((ticketId: string, newStatus: string) => {
    updateTicketStatusMutation.mutate(
      { ticketId, newStatus },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
        },
      }
    );
  }, [updateTicketStatusMutation]);

  const handleChecklistItemToggle = (ticketId: string, itemId: string, completed: boolean, newStatus?: string) => {
    // If a status is provided, this is a subtask toggle - use subtask status mutation
    if (newStatus) {
      updateSubtaskStatusMutation.mutate(
        { subtaskId: itemId, newStatus },
        {
          onSuccess: () => {
            // selectedTicket is computed from columns, so it will automatically update
          },
        }
      );
    } else {
      // This is a simple checklist toggle (not a subtask)
      // For now, we'll just update local state since this doesn't affect subtask status
      // In a real app, you might want to persist this separately
      if (selectedTicket?.id === ticketId) {
        const newChecklist = selectedTicket.checklist.map(item =>
          item.id === itemId ? { ...item, completed } : item
        );
        const completedCount = newChecklist.filter(item => item.completed).length;
        const progress = Math.round((completedCount / newChecklist.length) * 100);
        // selectedTicket is computed from columns, so it will automatically update
      }
    }
  };

  // Open add subtask modal
  const handleOpenAddSubtask = useCallback((parentTicket: Ticket) => {
    setAddSubtaskParentTicket(parentTicket);
    setIsAddSubtaskModalOpen(true);
  }, []);

  // Add new subtask
  const handleAddSubtask = (subtaskData: { name: string; description: string; status: string; priority: "low" | "medium" | "high" | "urgent" }) => {
    if (!addSubtaskParentTicket) return;
    
    const newSubtaskId = `subtask-${Date.now()}`;
    const isCompleted = subtaskData.status === "Done";
    
    // Create new ticket for the subtask (to be placed in its status column)
    const newSubtaskTicket: Ticket = {
      id: newSubtaskId,
      title: subtaskData.name,
      description: subtaskData.description || "", // Empty if not provided
      priority: subtaskData.priority,
      status: subtaskData.status,
      progress: isCompleted ? 100 : 0,
      checklist: [],
      assignees: addSubtaskParentTicket.assignees,
      parentId: addSubtaskParentTicket.id,
      epicId: addSubtaskParentTicket.epicId,
    };
    
    // Use mutation to add subtask
    addSubtaskMutation.mutate(
      {
        parentTicketId: addSubtaskParentTicket.id,
        subtask: newSubtaskTicket,
      },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
          setIsAddSubtaskModalOpen(false);
          setAddSubtaskParentTicket(null);
        },
      }
    );
  };

  // Handle description change for a ticket
  const handleDescriptionChange = (ticketId: string, description: string) => {
    updateTicketDescriptionMutation.mutate(
      { ticketId, description },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
        },
      }
    );
  };

  // Handle title change for a ticket
  const handleTitleChange = (ticketId: string, title: string) => {
    updateTicketTitleMutation.mutate(
      { ticketId, title },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
        },
      }
    );
  };

  // Handle priority change for a ticket
  const handlePriorityChange = (ticketId: string, newPriority: string) => {
    const priority = newPriority as "low" | "medium" | "high" | "urgent";
    updateTicketPriorityMutation.mutate(
      { ticketId, newPriority: priority },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
        },
      }
    );
  };

  // Build subtasks data map for CardModal (reactive to column changes)
  // Optimized: Only recompute when ticket data actually changes
  const subtasksDataMap = useMemo(() => {
    const map: Record<string, { id: string; status: string; priority: string; description?: string; title?: string }> = {};
    // Use a more efficient approach: iterate once and build the map
    columns.forEach(col => {
      col.tickets.forEach(ticket => {
        map[ticket.id] = {
          id: ticket.id,
          status: ticket.status,
          priority: ticket.priority,
          description: ticket.description,
          title: ticket.title,
        };
      });
    });
    return map;
  }, [columns]);

  // Handle subtask status change (moves the subtask to new column)
  const handleSubtaskStatusChange = useCallback((subtaskId: string, newStatus: string) => {
    updateSubtaskStatusMutation.mutate(
      { subtaskId, newStatus },
      {
        onSuccess: (newColumns) => {
          // The query cache is updated by the mutation hook
          // selectedTicket is computed from columns, so it will automatically update
          // Force a re-render by updating the selected item if it's the one being changed
          if (selectedItem?.id === subtaskId) {
            // The subtasksDataMap will update automatically when columns update
            // No need to manually update selectedItem
          }
        },
        onError: (error) => {
          console.error("Failed to update subtask status:", error);
        },
      }
    );
  }, [updateSubtaskStatusMutation, selectedItem]);

  // Handle subtask priority change
  const handleSubtaskPriorityChange = useCallback((subtaskId: string, newPriority: string) => {
    const priority = newPriority as "low" | "medium" | "high" | "urgent";
    updateSubtaskPriorityMutation.mutate(
      { subtaskId, newPriority: priority },
      {
        onSuccess: (newColumns) => {
          // The query cache is updated by the mutation hook
          // selectedTicket is computed from columns, so it will automatically update
        },
        onError: (error) => {
          console.error("Failed to update subtask priority:", error);
        },
      }
    );
  }, [updateSubtaskPriorityMutation]);

  // Handle subtask description change
  const handleSubtaskDescriptionChange = useCallback((subtaskId: string, description: string) => {
    updateSubtaskDescriptionMutation.mutate(
      { subtaskId, description },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
        },
      }
    );
  }, [updateSubtaskDescriptionMutation]);

  // Handle subtask title change
  const handleSubtaskTitleChange = useCallback((subtaskId: string, title: string) => {
    updateSubtaskTitleMutation.mutate(
      { subtaskId, title },
      {
        onSuccess: () => {
          // selectedTicket is computed from columns, so it will automatically update
          // Also update the selected item if it's the one being edited
          if (selectedItem?.id === subtaskId) {
            // The name will be updated when subtasksDataMap updates
          }
        },
      }
    );
  }, [updateSubtaskTitleMutation, selectedItem]);

  const ticketToCardData = useCallback((ticket: Ticket): CardData => {
    const epic = ticket.epicId ? getEpicById(ticket.epicId) : undefined;
    return {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description || "",
      priority: ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1),
      status: ticket.status,
      progress: ticket.progress,
      checklist: ticket.checklist,
      assignees: ticket.assignees,
      epic: epic ? { id: epic.id, title: epic.title, color: epic.color } : undefined,
    };
  }, []);

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full">
        {/* Columns Container */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((column) => (
            <DroppableColumn 
              key={column.id} 
              column={column}
              onOpenModal={handleOpenModal}
              expandedTicketId={expandedTicketId}
              onToggleExpand={handleToggleExpand}
              activeId={activeId}
              onChecklistReorder={handleChecklistReorder}
              onOpenAddSubtask={handleOpenAddSubtask}
            />
          ))}

          {/* Add Column */}
          <div className="min-w-[320px] max-w-[320px]">
            {isAddingColumn ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl p-3 shadow-sm border border-gray-200"
              >
                <input
                  type="text"
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Enter column title..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 mb-2"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddColumn();
                    if (e.key === "Escape") setIsAddingColumn(false);
                  }}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddColumn}
                    className="flex-1 px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingColumn(false);
                      setNewColumnTitle("");
                    }}
                    className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <button
                onClick={() => setIsAddingColumn(true)}
                className="h-10 flex items-center justify-center gap-1.5 px-4 text-sm text-gray-400 hover:text-gray-600 hover:bg-gray-100/80 rounded-lg transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add column
              </button>
            )}
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeTicket ? <DragOverlayCard ticket={activeTicket} /> : null}
        </DragOverlay>

        {/* Modal */}
        {selectedTicket && (
          <CardModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setSelectedTicketId(null);
              setSelectedItem(null);
            }}
            data={ticketToCardData(selectedTicket)}
            availableStatuses={availableStatuses}
            subtasksDataMap={subtasksDataMap}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onDescriptionChange={handleDescriptionChange}
            onTitleChange={handleTitleChange}
            onSubtaskStatusChange={handleSubtaskStatusChange}
            onSubtaskPriorityChange={handleSubtaskPriorityChange}
            onSubtaskDescriptionChange={handleSubtaskDescriptionChange}
            onSubtaskTitleChange={handleSubtaskTitleChange}
            onChecklistItemToggle={handleChecklistItemToggle}
            selectedItem={selectedItem}
            onOpenAddSubtask={() => {
              handleOpenAddSubtask(selectedTicket);
            }}
          />
        )}

        {/* Add Subtask Modal */}
        {addSubtaskParentTicket && (
          <AddSubtaskModal
            isOpen={isAddSubtaskModalOpen}
            onClose={() => {
              setIsAddSubtaskModalOpen(false);
              setAddSubtaskParentTicket(null);
            }}
            onAddSubtask={handleAddSubtask}
            parentTitle={addSubtaskParentTicket.title}
            availableStatuses={availableStatuses}
          />
        )}
      </div>
    </DndContext>
  );
}
