"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import CardModal, { CardData, ChecklistItem } from "./CardModal";

// Card data
const cardData: CardData = {
  id: "1",
  title: "Design System",
  description: "Project Task",
  priority: "Urgent",
  status: "In Progress",
  progress: 75,
  checklist: [
    { id: "1", name: "Design Tokens", completed: true },
    { id: "2", name: "Color System", completed: true },
    { id: "3", name: "Type System", completed: true },
    { id: "4", name: "Documentation", completed: false },
  ],
  assignees: [
    { id: "1", initials: "JD", name: "John Doe", color: "purple", comments: 5 },
    { id: "2", initials: "AK", name: "Anna Kim", color: "blue", comments: 12 },
    { id: "3", initials: "MR", name: "Mike Ross", color: "emerald", comments: 3 },
  ],
};

export default function Card() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);

  const handleToggle = () => setIsExpanded(!isExpanded);

  const handleOpenModal = (e: React.MouseEvent, item?: ChecklistItem) => {
    e.stopPropagation();
    setSelectedItem(item || null);
    setIsModalOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <>
    <motion.div
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`Design System card, ${isExpanded ? "expanded" : "collapsed"}. Press Enter to ${isExpanded ? "collapse" : "expand"}.`}
      onClick={handleToggle}
      onKeyDown={handleKeyDown}
      className="bg-white rounded-xl p-4 pb-2 flex flex-col cursor-pointer overflow-hidden relative border border-gray-100 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
      initial={false}
      animate={{
        width: 380,
        height: isExpanded ? 420 : 110,
      }}
      whileHover={{
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
      }}
      whileTap={{ scale: 0.98 }}
      transition={{
        duration: isExpanded ? 0.35 : 0.2,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      {/* Progress Border - Bottom only */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-xl overflow-hidden">
        <div 
          className="h-full bg-linear-to-r from-emerald-400 to-emerald-500 transition-all duration-500 ease-out"
          style={{ width: "75%" }}
        />
      </div>
        {/* Title Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-gray-800 truncate flex-1">Design System</span>
          
          {/* Progress count - Top right */}
          {!isExpanded && (
            <span className="text-[10px] text-gray-400 font-medium shrink-0">3/4</span>
          )}
        </div>

      {/* Progress bar - Expanded (with pill container) */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 top-12 flex items-center gap-3 px-4 py-3 border border-gray-200 bg-gray-50/50 rounded-full"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, delay: 0.1 }}
        >
          {/* Checklist icon + "3 out of 4" */}
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-4 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
            <span className="text-xs text-gray-500 font-medium">3 out of 4</span>
          </div>

          {/* Progress bar */}
          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full w-[75%] bg-linear-to-r from-emerald-400 to-emerald-600 rounded-full" />
          </div>

          {/* Percentage */}
          <span className="text-xs text-gray-500 font-semibold">75%</span>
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
          {cardData.checklist.map((item) => (
            <div 
              key={item.id}
              className="flex items-center gap-3 p-1 -ml-1 rounded-md hover:bg-gray-50 transition-colors"
              onClick={(e) => handleOpenModal(e, item)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className={`size-5 ${item.completed ? "text-emerald-500" : "text-gray-300"}`}
              >
                <path
                  fillRule="evenodd"
                  d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                  clipRule="evenodd"
                />
              </svg>
              <span className={`text-sm ${item.completed ? "text-gray-700" : "text-gray-400"}`}>
                {item.name}
              </span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Tags - Collapsed (horizontal) */}
      {!isExpanded && (
        <motion.div
          className="flex items-center justify-between absolute left-4 right-4 bottom-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* Left: Urgent + In Progress */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="size-3.5 text-red-500"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z"
                />
              </svg>
              <span className="text-xs text-red-600 font-medium">Urgent</span>
            </div>
            <div className="flex items-center gap-1 px-1 py-1 bg-blue-50 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="size-3.5 text-blue-500"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
              <span className="text-xs text-blue-600 font-medium">In Progress</span>
            </div>
          </div>

          {/* Right: Avatars */}
          <div className="flex -space-x-1.5">
            <div className="size-6 rounded-full bg-linear-to-br from-purple-400 to-purple-600 border-2 border-white flex items-center justify-center">
              <span className="text-[10px] text-white font-medium">JD</span>
            </div>
            <div className="size-6 rounded-full bg-linear-to-br from-blue-400 to-blue-600 border-2 border-white flex items-center justify-center">
              <span className="text-[10px] text-white font-medium">AK</span>
            </div>
            <div className="size-6 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 border-2 border-white flex items-center justify-center">
              <span className="text-[10px] text-white font-medium">MR</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Priority & Status - Expanded (vertical) */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-16 flex flex-col gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          onClick={(e) => handleOpenModal(e)}
        >
          {/* Priority */}
          <div className="flex items-center gap-2 p-1 -ml-1 rounded-md hover:bg-gray-50 transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-4 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5"
              />
            </svg>
            <span className="text-xs text-gray-500">Priority:</span>
            <span className="text-xs text-red-600 font-semibold">Urgent</span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-4 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
              />
            </svg>
            <span className="text-xs text-gray-500">Status:</span>
            <span className="text-xs text-blue-600 font-semibold">In Progress</span>
          </div>
        </motion.div>
      )}

      {/* Avatars - Expanded */}
      {isExpanded && (
        <motion.div
          className="absolute left-4 right-4 bottom-4 flex items-center justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, delay: 0.25 }}
          onClick={(e) => handleOpenModal(e)}
        >
          <div className="flex -space-x-2 hover:scale-105 transition-transform">
            <div className="size-8 rounded-full bg-linear-to-br from-purple-400 to-purple-600 border-2 border-white flex items-center justify-center">
              <span className="text-xs text-white font-medium">JD</span>
            </div>
            <div className="size-8 rounded-full bg-linear-to-br from-blue-400 to-blue-600 border-2 border-white flex items-center justify-center">
              <span className="text-xs text-white font-medium">AK</span>
            </div>
            <div className="size-8 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 border-2 border-white flex items-center justify-center">
              <span className="text-xs text-white font-medium">MR</span>
            </div>
          </div>
          <span className="text-xs text-gray-400">3 members</span>
        </motion.div>
      )}
    </motion.div>

    {/* Modal */}
    <CardModal 
      isOpen={isModalOpen} 
      onClose={() => setIsModalOpen(false)} 
      data={cardData}
      selectedItem={selectedItem}
    />
    </>
  );
}
