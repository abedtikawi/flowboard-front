"use client";

import { useState, useId } from "react";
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

// Types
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
}

export interface Column {
  id: string;
  title: string;
  color: string;
  tickets: Ticket[];
}

interface BoardProps {
  columns: Column[];
  onColumnsChange?: (columns: Column[]) => void;
}

const priorityColors = {
  low: { bg: "bg-gray-50", text: "text-gray-600", icon: "text-gray-400" },
  medium: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
  high: { bg: "bg-orange-50", text: "text-orange-600", icon: "text-orange-500" },
  urgent: { bg: "bg-red-50", text: "text-red-600", icon: "text-red-500" },
};

const statusColors: Record<string, { bg: string; text: string; icon: string }> = {
  "To Do": { bg: "bg-gray-50", text: "text-gray-600", icon: "text-gray-400" },
  "In Progress": { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
  "In Review": { bg: "bg-amber-50", text: "text-amber-600", icon: "text-amber-500" },
  "Done": { bg: "bg-emerald-50", text: "text-emerald-600", icon: "text-emerald-500" },
};

const colorMap: Record<string, string> = {
  purple: "from-purple-400 to-purple-600",
  blue: "from-blue-400 to-blue-600",
  emerald: "from-emerald-400 to-emerald-600",
};

// Sortable Ticket Card
function SortableTicketCard({ 
  ticket, 
  onOpenModal,
  isExpanded,
  onToggleExpand,
  isDragging: isGlobalDragging,
}: { 
  ticket: Ticket; 
  onOpenModal: (ticket: Ticket, item: ChecklistItem | null) => void;
  isExpanded: boolean;
  onToggleExpand: (ticketId: string) => void;
  isDragging?: boolean;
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

  const priorityStyle = priorityColors[ticket.priority];
  const statusStyle = statusColors[ticket.status] || statusColors["To Do"];
  const completedCount = ticket.checklist.filter((item) => item.completed).length;
  const hasChecklist = ticket.checklist.length > 0;

  const collapsedHeight = 90;
  const expandedHeight = 280 + (ticket.checklist.length * 36);

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasChecklist) {
      onOpenModal(ticket, null);
      return;
    }
    onToggleExpand(ticket.id);
  };

  const handleChecklistItemClick = (e: React.MouseEvent, item: ChecklistItem) => {
    e.stopPropagation();
    onOpenModal(ticket, item);
  };

  const handleOpenModalFromElement = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenModal(ticket, null);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...(isExpanded ? {} : { ...attributes, ...listeners })}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`${ticket.title} card, ${isExpanded ? "expanded" : "collapsed"}. Press Enter to ${isExpanded ? "collapse" : "expand"}.`}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick(e as unknown as React.MouseEvent);
        }
      }}
      className={`bg-white rounded-xl p-4 pb-2 flex flex-col cursor-pointer overflow-hidden relative border border-gray-200 shadow-sm select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
        !isExpanded ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      initial={false}
      animate={{
        height: isExpanded ? expandedHeight : collapsedHeight,
      }}
      whileHover={!isDragging && !isGlobalDragging ? {
        boxShadow: "0 8px 20px -4px rgba(0, 0, 0, 0.12), 0 4px 8px -4px rgba(0, 0, 0, 0.08)",
        borderColor: "rgb(209 213 219)",
      } : undefined}
      whileTap={!isExpanded && !isDragging ? { scale: 0.98 } : undefined}
      transition={{
        duration: isExpanded ? 0.35 : 0.2,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      {/* Progress Border - Bottom only */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-xl overflow-hidden">
        <div 
          className="h-full bg-linear-to-r from-emerald-400 to-emerald-500 transition-all duration-500 ease-out"
          style={{ width: `${ticket.progress}%` }}
        />
      </div>

      {/* Title Row */}
      <div className="flex items-center justify-between gap-2">
        {isExpanded ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(ticket.id);
            }}
            className="shrink-0 p-1 -ml-1 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Collapse card"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </button>
        ) : null}
        
        <span 
          className={`text-sm font-semibold text-gray-800 truncate ${
            isExpanded ? "flex-1 text-center cursor-pointer hover:text-gray-600" : "flex-1"
          }`}
          onClick={isExpanded ? (e) => {
            e.stopPropagation();
            onOpenModal(ticket, null);
          } : undefined}
        >
          {ticket.title}
        </span>
        
        {isExpanded ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal(ticket, null);
            }}
            className="shrink-0 p-1 -mr-1 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Open in full view"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
          </button>
        ) : (
          <span className="text-[10px] text-gray-400 font-medium shrink-0">
            {completedCount}/{ticket.checklist.length}
          </span>
        )}
      </div>

      {/* Progress bar - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 top-12 flex items-center gap-3 px-4 py-3 border border-gray-200 bg-gray-50/50 rounded-full"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          onClick={handleOpenModalFromElement}
        >
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <span className="text-xs text-gray-500 font-medium">{completedCount} out of {ticket.checklist.length}</span>
          </div>
          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-linear-to-r from-emerald-400 to-emerald-600 rounded-full" style={{ width: `${ticket.progress}%` }} />
          </div>
          <span className="text-xs text-gray-500 font-semibold">{ticket.progress}%</span>
        </motion.div>
      )}

      {/* Checklist Items - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-8 right-4 top-28 flex flex-col gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
        >
          {ticket.checklist.map((item) => (
            <div 
              key={item.id}
              className="flex items-center gap-3 p-1 -ml-1 rounded-md hover:bg-gray-50 transition-colors"
              onClick={(e) => handleChecklistItemClick(e, item)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`size-5 ${item.completed ? "text-emerald-500" : "text-gray-300"}`}>
                <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
              </svg>
              <span className={`text-sm ${item.completed ? "text-gray-700" : "text-gray-400"}`}>{item.name}</span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Tags - Collapsed */}
      {!isExpanded && (
        <motion.div
          className="flex items-center justify-between absolute left-4 right-4 bottom-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${priorityStyle.bg}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={`size-3.5 ${priorityStyle.icon}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
              </svg>
              <span className={`text-xs font-medium ${priorityStyle.text}`}>
                {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
              </span>
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${statusStyle.bg}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={`size-3.5 ${statusStyle.icon}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <span className={`text-xs font-medium ${statusStyle.text}`}>{ticket.status}</span>
            </div>
          </div>
          <div className="flex -space-x-1.5">
            {ticket.assignees.slice(0, 3).map((assignee) => (
              <div key={assignee.id} className={`size-6 rounded-full bg-linear-to-br ${colorMap[assignee.color]} border-2 border-white flex items-center justify-center`}>
                <span className="text-[10px] text-white font-medium">{assignee.initials}</span>
              </div>
            ))}
            {ticket.assignees.length > 3 && (
              <div className="size-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                <span className="text-[10px] text-gray-500 font-medium">+{ticket.assignees.length - 3}</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Priority & Status - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-14 flex flex-col gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          onClick={handleOpenModalFromElement}
        >
          <div className="flex items-center gap-2 p-1 -ml-1 rounded-md hover:bg-gray-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
            </svg>
            <span className="text-xs text-gray-500">Priority:</span>
            <span className={`text-xs font-semibold ${priorityStyle.text}`}>
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
            </svg>
            <span className="text-xs text-gray-500">Status:</span>
            <span className={`text-xs font-semibold ${statusStyle.text}`}>{ticket.status}</span>
          </div>
        </motion.div>
      )}

      {/* Avatars - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-3 flex items-center justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.25 }}
          onClick={handleOpenModalFromElement}
        >
          <div className="flex -space-x-2 hover:scale-105 transition-transform">
            {ticket.assignees.slice(0, 3).map((assignee) => (
              <div key={assignee.id} className={`size-8 rounded-full bg-linear-to-br ${colorMap[assignee.color]} border-2 border-white flex items-center justify-center`}>
                <span className="text-xs text-white font-medium">{assignee.initials}</span>
              </div>
            ))}
            {ticket.assignees.length > 3 && (
              <div className="size-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                <span className="text-xs text-gray-500 font-medium">+{ticket.assignees.length - 3}</span>
              </div>
            )}
          </div>
          <span className="text-xs text-gray-400">{ticket.assignees.length} members</span>
        </motion.div>
      )}
    </motion.div>
  );
}

// Drag Overlay Card (simplified version shown while dragging)
function DragOverlayCard({ ticket }: { ticket: Ticket }) {
  const priorityStyle = priorityColors[ticket.priority];
  const completedCount = ticket.checklist.filter((item) => item.completed).length;

  return (
    <div className="bg-white rounded-xl p-4 pb-2 w-[296px] h-[90px] border-2 border-indigo-400 shadow-2xl cursor-grabbing relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-xl overflow-hidden">
        <div className="h-full bg-linear-to-r from-emerald-400 to-emerald-500" style={{ width: `${ticket.progress}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-sm font-semibold text-gray-800 truncate flex-1">{ticket.title}</span>
        <span className="text-[10px] text-gray-400 font-medium shrink-0">{completedCount}/{ticket.checklist.length}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${priorityStyle.bg}`}>
          <span className={`text-xs font-medium ${priorityStyle.text}`}>
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
        </div>
      </div>
    </div>
  );
}

// Droppable Column with Sortable Context
function DroppableColumn({ 
  column, 
  onAddTicket,
  onOpenModal,
  expandedTicketId,
  onToggleExpand,
  activeId,
}: { 
  column: Column; 
  onAddTicket?: () => void;
  onOpenModal: (ticket: Ticket, item: ChecklistItem | null) => void;
  expandedTicketId: string | null;
  onToggleExpand: (ticketId: string) => void;
  activeId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { column, type: "column" },
  });

  const ticketIds = column.tickets.map(t => t.id);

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
}

// Find which column contains a ticket
function findColumnByTicketId(columns: Column[], ticketId: string): Column | undefined {
  return columns.find(col => col.tickets.some(t => t.id === ticketId));
}

export default function Board({ columns: initialColumns, onColumnsChange }: BoardProps) {
  const dndId = useId();
  const [columns, setColumns] = useState(initialColumns);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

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

  const handleDragStart = (event: DragStartEvent) => {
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
  };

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

      const newColumns = columns.map(col => {
        if (col.id === sourceColumn.id) {
          return {
            ...col,
            tickets: arrayMove(col.tickets, oldIndex, newIndex),
          };
        }
        return col;
      });

      setColumns(newColumns);
      onColumnsChange?.(newColumns);
    } else {
      // Different column - move ticket
      const statusMap: Record<string, string> = {
        "todo": "To Do",
        "in-progress": "In Progress",
        "review": "In Review",
        "done": "Done",
      };

      const updatedTicket = {
        ...sourceTicket,
        status: statusMap[targetColumn.id] || sourceTicket.status,
      };

      const newColumns = columns.map(col => {
        if (col.id === sourceColumn.id) {
          return {
            ...col,
            tickets: col.tickets.filter(t => t.id !== activeTicketId),
          };
        }
        if (col.id === targetColumn!.id) {
          const newTickets = [...col.tickets];
          const insertIndex = targetIndex !== undefined ? targetIndex : newTickets.length;
          newTickets.splice(insertIndex, 0, updatedTicket);
          return {
            ...col,
            tickets: newTickets,
          };
        }
        return col;
      });

      setColumns(newColumns);
      onColumnsChange?.(newColumns);
    }
  };

  const handleAddColumn = () => {
    if (newColumnTitle.trim()) {
      const newColumn: Column = {
        id: `column-${Date.now()}`,
        title: newColumnTitle.trim(),
        color: "bg-gray-400",
        tickets: [],
      };
      const updatedColumns = [...columns, newColumn];
      setColumns(updatedColumns);
      onColumnsChange?.(updatedColumns);
      setNewColumnTitle("");
      setIsAddingColumn(false);
    }
  };

  const handleToggleExpand = (ticketId: string) => {
    setExpandedTicketId(expandedTicketId === ticketId ? null : ticketId);
  };

  const handleOpenModal = (ticket: Ticket, item: ChecklistItem | null) => {
    setSelectedTicket(ticket);
    setSelectedItem(item || ticket.checklist[0] || null);
    setIsModalOpen(true);
  };

  const ticketToCardData = (ticket: Ticket): CardData => ({
    id: ticket.id,
    title: ticket.title,
    description: ticket.description || "Project Task",
    priority: ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1),
    status: ticket.status,
    progress: ticket.progress,
    checklist: ticket.checklist,
    assignees: ticket.assignees,
  });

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
              setSelectedTicket(null);
              setSelectedItem(null);
            }}
            data={ticketToCardData(selectedTicket)}
            selectedItem={selectedItem}
          />
        )}
      </div>
    </DndContext>
  );
}
