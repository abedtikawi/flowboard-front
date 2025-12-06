"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface SubtaskData {
  name: string;
  description: string;
  status: string;
  priority: "low" | "medium" | "high" | "urgent";
}

interface AddSubtaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSubtask: (subtask: SubtaskData) => void;
  parentTitle: string;
  availableStatuses: { id: string; title: string; color: string }[];
}

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  "To Do": { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  "In Progress": { bg: "bg-blue-100", text: "text-blue-600", dot: "bg-blue-500" },
  "In Review": { bg: "bg-amber-100", text: "text-amber-600", dot: "bg-amber-500" },
  "Done": { bg: "bg-emerald-100", text: "text-emerald-600", dot: "bg-emerald-500" },
};

const priorities = [
  { id: "low", label: "Low", color: "bg-gray-400", textColor: "text-gray-600" },
  { id: "medium", label: "Medium", color: "bg-blue-500", textColor: "text-blue-600" },
  { id: "high", label: "High", color: "bg-orange-500", textColor: "text-orange-600" },
  { id: "urgent", label: "Urgent", color: "bg-red-500", textColor: "text-red-600" },
];

const getStatusStyle = (status: string) => {
  return statusColors[status] || statusColors["To Do"];
};

export default function AddSubtaskModal({
  isOpen,
  onClose,
  onAddSubtask,
  parentTitle,
  availableStatuses,
}: AddSubtaskModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("To Do");
  const [selectedPriority, setSelectedPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setName("");
      setDescription("");
      setSelectedStatus("To Do");
      setSelectedPriority("medium");
      setIsStatusDropdownOpen(false);
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    
    onAddSubtask({
      name: name.trim(),
      description: description.trim(),
      status: selectedStatus,
      priority: selectedPriority,
    });
    
    // Reset and close
    setName("");
    setDescription("");
    setSelectedStatus("To Do");
    setSelectedPriority("medium");
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.metaKey && name.trim()) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === "Escape") {
      onClose();
    }
  };

  const statusStyle = getStatusStyle(selectedStatus);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 400 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-xl shadow-2xl border border-gray-200 w-[480px] max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-indigo-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Add Subtask</h3>
                    <p className="text-xs text-gray-500 truncate max-w-[250px]">to {parentTitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded">⌘ + Enter</span>
                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Subtask Name */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Subtask Name <span className="text-red-400">*</span>
                </label>
                <input
                  ref={inputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="What needs to be done?"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details about this subtask..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400 resize-none"
                />
              </div>

              {/* Status & Priority Row */}
              <div className="grid grid-cols-2 gap-4">
                {/* Status Selector */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Status
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-sm border border-gray-200 rounded-lg hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`size-2 rounded-full ${statusStyle.dot}`} />
                        <span className={`text-xs font-medium ${statusStyle.text}`}>{selectedStatus}</span>
                      </div>
                      <motion.svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="size-4 text-gray-400"
                        animate={{ rotate: isStatusDropdownOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                      </motion.svg>
                    </button>

                    <AnimatePresence>
                      {isStatusDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
                        >
                          {availableStatuses.map((status) => {
                            const style = getStatusStyle(status.title);
                            return (
                              <button
                                key={status.id}
                                onClick={() => {
                                  setSelectedStatus(status.title);
                                  setIsStatusDropdownOpen(false);
                                }}
                                className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                                  selectedStatus === status.title ? "bg-gray-50" : ""
                                }`}
                              >
                                <span className={`size-2 rounded-full ${status.color}`} />
                                <span className="text-xs text-gray-700 flex-1">{status.title}</span>
                                {selectedStatus === status.title && (
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-3.5 text-indigo-500">
                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Priority Selector */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Priority
                  </label>
                  <div className="flex gap-1">
                    {priorities.map((p) => (
                      <motion.button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPriority(p.id as "low" | "medium" | "high" | "urgent")}
                        className={`flex-1 py-2 px-1 text-[10px] font-medium rounded-md border transition-all ${
                          selectedPriority === p.id
                            ? `${p.color} text-white border-transparent`
                            : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {p.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-start gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-blue-500 shrink-0 mt-0.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                  </svg>
                  <p className="text-xs text-blue-700">
                    The subtask will be added to the &quot;{selectedStatus}&quot; column on the board.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-end gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <motion.button
                onClick={handleSubmit}
                disabled={!name.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
                whileHover={{ scale: name.trim() ? 1.02 : 1 }}
                whileTap={{ scale: name.trim() ? 0.98 : 1 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Subtask
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
