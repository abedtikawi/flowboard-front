"use client";

import { useId, memo } from "react";
import { motion } from "framer-motion";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChecklistItem } from "./CardModal";
import { getEpicById } from "../data/boardData";
import { Ticket, Epic } from "./Board";

// Priority colors configuration
const priorityColors = {
  low: { bg: "bg-gray-50", text: "text-gray-600", icon: "text-gray-400" },
  medium: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-400" },
  high: { bg: "bg-orange-50", text: "text-orange-600", icon: "text-orange-400" },
  urgent: { bg: "bg-red-50", text: "text-red-600", icon: "text-red-400" },
};

// Avatar color gradients
const colorMap = {
  purple: "from-purple-400 to-purple-600",
  blue: "from-blue-400 to-blue-600",
  emerald: "from-emerald-400 to-emerald-600",
};

// Sortable Checklist Item Component
function SortableChecklistItem({
  item,
  onItemClick,
}: {
  item: ChecklistItem;
  onItemClick: (e: React.MouseEvent, item: ChecklistItem) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`flex items-center gap-3 p-2 -ml-2 rounded-lg hover:bg-gray-50 transition-colors cursor-grab active:cursor-grabbing ${
        isDragging ? "bg-gray-50 shadow-sm" : ""
      }`}
      onClick={(e) => onItemClick(e, item)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`size-5 shrink-0 ${item.completed ? "text-emerald-500" : "text-gray-300"}`}
      >
        <path
          fillRule="evenodd"
          d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
          clipRule="evenodd"
        />
      </svg>
      <span className={`text-sm ${item.completed ? "text-gray-700" : "text-gray-500"}`}>
        {item.name}
      </span>
    </div>
  );
}

interface CardProps {
  ticket: Ticket;
  isExpanded: boolean;
  isDragging?: boolean;
  onToggleExpand: (ticketId: string) => void;
  onOpenModal: (ticket: Ticket, item: ChecklistItem | null) => void;
  onChecklistReorder?: (ticketId: string, newChecklist: ChecklistItem[]) => void;
  onOpenAddSubtask?: () => void;
  // DnD props
  dragRef?: React.Ref<HTMLDivElement>;
  dragStyle?: React.CSSProperties;
  dragAttributes?: Record<string, unknown>;
  dragListeners?: Record<string, unknown>;
}

const Card = memo(function Card({
  ticket,
  isExpanded,
  isDragging = false,
  onToggleExpand,
  onOpenModal,
  onChecklistReorder,
  onOpenAddSubtask,
  dragRef,
  dragStyle,
  dragAttributes,
  dragListeners,
}: CardProps) {
  const checklistDndId = useId();
  const priorityStyle = priorityColors[ticket.priority];
  const completedCount = ticket.checklist.filter((item) => item.completed).length;
  const hasChecklist = ticket.checklist.length > 0;
  const epic = ticket.epicId ? getEpicById(ticket.epicId) : undefined;

  // Increased heights
  const collapsedHeight = 110;
  const epicExpandedHeight = epic ? 28 : 0;
  const expandedHeight = 320 + (ticket.checklist.length * 44) + epicExpandedHeight;

  // Sensors for checklist reordering
  const checklistSensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleChecklistDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = ticket.checklist.findIndex(item => item.id === active.id);
    const newIndex = ticket.checklist.findIndex(item => item.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const newChecklist = arrayMove(ticket.checklist, oldIndex, newIndex);
      onChecklistReorder?.(ticket.id, newChecklist);
    }
  };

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
      ref={dragRef}
      style={dragStyle}
      {...(isExpanded ? {} : { ...dragAttributes, ...dragListeners })}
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
      className={`bg-white rounded-xl p-4 pb-3 flex flex-col cursor-pointer overflow-hidden relative border border-gray-200 shadow-sm select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
        !isExpanded ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      initial={false}
      animate={{
        height: isExpanded ? expandedHeight : collapsedHeight,
      }}
      whileHover={!isDragging ? {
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
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-100 rounded-b-xl overflow-hidden">
        <div 
          className="h-full bg-linear-to-r from-emerald-400 to-emerald-500 transition-all duration-500 ease-out"
          style={{ width: `${ticket.progress}%` }}
        />
      </div>

      {/* Title Row */}
      <div className="flex items-center justify-between gap-2 mb-1">
        {isExpanded ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(ticket.id);
            }}
            className="shrink-0 p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 transition-colors"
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
            className="shrink-0 p-1.5 -mr-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Open in full view"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
          </button>
        ) : (
          <span className="text-[11px] text-gray-400 font-medium shrink-0 bg-gray-50 px-1.5 py-0.5 rounded">
            {completedCount}/{ticket.checklist.length}
          </span>
        )}
      </div>

      {/* Epic Badge - Under Title (Collapsed) */}
      {!isExpanded && epic && (
        <div className="flex items-center gap-1.5 mb-2">
          <div className={`size-2 rounded-full ${epic.color}`} />
          <span className="text-[11px] font-medium text-gray-500 truncate">
            {epic.title}
          </span>
        </div>
      )}

      {/* Progress bar - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 top-14 flex items-center gap-3 px-4 py-3 border border-gray-200 bg-gray-50/50 rounded-full"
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

      {/* Checklist Items - Expanded (Sortable) */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 top-32 flex flex-col gap-0.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
          onClick={(e) => e.stopPropagation()}
        >
          <DndContext
            id={checklistDndId}
            sensors={checklistSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleChecklistDragEnd}
          >
            <SortableContext
              items={ticket.checklist.map(item => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {ticket.checklist.map((item) => (
                <SortableChecklistItem
                  key={item.id}
                  item={item}
                  onItemClick={handleChecklistItemClick}
                />
              ))}
            </SortableContext>
          </DndContext>

          {/* Add Task Button */}
          <button
            className="size-8 mx-auto mt-3 flex items-center justify-center rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all hover:scale-110 active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAddSubtask?.();
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
          </button>
        </motion.div>
      )}

      {/* Bottom Row - Collapsed (Priority + Avatars) */}
      {!isExpanded && (
        <motion.div
          className="flex items-center justify-between absolute left-4 right-4 bottom-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* Priority Tag */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${priorityStyle.bg}`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={`size-3.5 ${priorityStyle.icon}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
            </svg>
            <span className={`text-xs font-medium ${priorityStyle.text}`}>
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
            </span>
          </div>
          
          {/* Avatars */}
          <div className="flex -space-x-2">
            {ticket.assignees.slice(0, 3).map((assignee) => (
              <div key={assignee.id} className={`size-7 rounded-full bg-linear-to-br ${colorMap[assignee.color]} border-2 border-white flex items-center justify-center shadow-sm`}>
                <span className="text-[10px] text-white font-medium">{assignee.initials}</span>
              </div>
            ))}
            {ticket.assignees.length > 3 && (
              <div className="size-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                <span className="text-[10px] text-gray-500 font-medium">+{ticket.assignees.length - 3}</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Epic - Expanded (Under Title) */}
      {isExpanded && epic && (
        <motion.div
          className="absolute left-4 right-4 bottom-[92px] flex items-center gap-2 p-2 -ml-2 rounded-lg hover:bg-gray-50 transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.18 }}
          onClick={handleOpenModalFromElement}
        >
          <div className={`size-5 rounded-md ${epic.color} flex items-center justify-center`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3 text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </div>
          <span className="text-xs text-gray-500">Epic:</span>
          <span className="text-xs font-semibold text-gray-700">
            {epic.title}
          </span>
        </motion.div>
      )}

      {/* Priority - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-16 flex items-center gap-2 p-2 -ml-2 rounded-lg hover:bg-gray-50 transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          onClick={handleOpenModalFromElement}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-5 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
          </svg>
          <span className="text-xs text-gray-500">Priority:</span>
          <span className={`text-xs font-semibold ${priorityStyle.text}`}>
            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
          </span>
        </motion.div>
      )}

      {/* Avatars - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-4 flex items-center justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.22 }}
          onClick={handleOpenModalFromElement}
        >
          <div className="flex -space-x-2">
            {ticket.assignees.slice(0, 4).map((assignee) => (
              <div key={assignee.id} className={`size-8 rounded-full bg-linear-to-br ${colorMap[assignee.color]} border-2 border-white flex items-center justify-center shadow-sm`}>
                <span className="text-xs text-white font-medium">{assignee.initials}</span>
              </div>
            ))}
            {ticket.assignees.length > 4 && (
              <div className="size-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                <span className="text-xs text-gray-500 font-medium">+{ticket.assignees.length - 4}</span>
              </div>
            )}
          </div>
          <span className="text-xs text-gray-400">{ticket.assignees.length} member{ticket.assignees.length !== 1 ? 's' : ''}</span>
        </motion.div>
      )}
    </motion.div>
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

export default Card;

// Export for use in Board.tsx with DnD
export { priorityColors, colorMap };

