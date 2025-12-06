"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Epic {
  id: string;
  title: string;
  color: string;
}

export interface Collaborator {
  id: string;
  initials: string;
  name: string;
  color: "purple" | "blue" | "emerald";
  comments?: number;
}

export interface SubTask {
  id: string;
  name: string;
  completed: boolean;
  status: string; // "To Do" | "In Progress" | "Done" etc.
}

export interface NewTaskData {
  title: string;
  epicId: string | null;
  description: string;
  priority: string;
  subTasks: SubTask[];
  collaborators: Collaborator[];
}

interface CreateNewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
  onCreateTask: (task: NewTaskData) => void;
  epics?: Epic[];
  availableStatuses?: string[];
  availableCollaborators?: Collaborator[];
}

const defaultEpics: Epic[] = [
  { id: "epic-1", title: "Design System", color: "bg-purple-500" },
  { id: "epic-2", title: "Authentication", color: "bg-blue-500" },
  { id: "epic-3", title: "Dashboard", color: "bg-emerald-500" },
  { id: "epic-4", title: "API Development", color: "bg-amber-500" },
  { id: "epic-5", title: "Mobile App", color: "bg-rose-500" },
];

const defaultStatuses = ["To Do", "In Progress", "In Review", "Done"];

const defaultCollaborators: Collaborator[] = [
  { id: "1", initials: "JD", name: "John Doe", color: "purple", comments: 0 },
  { id: "2", initials: "AK", name: "Anna Kim", color: "blue", comments: 0 },
  { id: "3", initials: "MR", name: "Mike Ross", color: "emerald", comments: 0 },
  { id: "4", initials: "SL", name: "Sarah Lee", color: "purple", comments: 0 },
  { id: "5", initials: "TW", name: "Tom Wilson", color: "blue", comments: 0 },
];

const colorMap: Record<string, string> = {
  purple: "from-purple-400 to-purple-600",
  blue: "from-blue-400 to-blue-600",
  emerald: "from-emerald-400 to-emerald-600",
};

const priorities = [
  { id: "low", label: "Low", color: "bg-gray-400", textColor: "text-gray-600", bgLight: "bg-gray-50" },
  { id: "medium", label: "Medium", color: "bg-blue-500", textColor: "text-blue-600", bgLight: "bg-blue-50" },
  { id: "high", label: "High", color: "bg-orange-500", textColor: "text-orange-600", bgLight: "bg-orange-50" },
  { id: "urgent", label: "Urgent", color: "bg-red-500", textColor: "text-red-600", bgLight: "bg-red-50" },
];

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  "To Do": { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  "In Progress": { bg: "bg-blue-100", text: "text-blue-600", dot: "bg-blue-500" },
  "In Review": { bg: "bg-amber-100", text: "text-amber-600", dot: "bg-amber-500" },
  "Done": { bg: "bg-emerald-100", text: "text-emerald-600", dot: "bg-emerald-500" },
};

const getStatusStyle = (status: string) => {
  return statusColors[status] || statusColors["To Do"];
};

// Tooltip Component
function Tooltip({ children, content, show }: { children: React.ReactNode; content: string; show: boolean }) {
  return (
    <div className="relative inline-flex">
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-2 px-3 py-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg whitespace-nowrap z-50"
          >
            {content}
            <div className="absolute top-full left-4 -mt-1">
              <div className="border-4 border-transparent border-t-gray-900" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Live Preview Card Component
function PreviewCard({ 
  title, 
  epic, 
  priority, 
  subTasks,
  collaborators,
}: { 
  title: string; 
  epic: Epic | undefined; 
  priority: typeof priorities[0];
  subTasks: SubTask[];
  collaborators: Collaborator[];
}) {
  const completedCount = subTasks.filter(t => t.status === "Done").length;
  const progress = subTasks.length > 0 ? Math.round((completedCount / subTasks.length) * 100) : 0;

  return (
    <div className="bg-white rounded-xl p-4 pb-3 flex flex-col overflow-hidden relative border border-gray-200 shadow-sm h-full min-h-[400px]">
      {/* Progress Border - Bottom only */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-100 rounded-b-xl overflow-hidden">
        <motion.div 
          className="h-full bg-linear-to-r from-emerald-400 to-emerald-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Title Row */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <button className="shrink-0 p-1.5 -ml-1.5 rounded-lg bg-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
        </button>
        
        <span className="text-sm font-semibold text-gray-800 truncate flex-1 text-center">
          {title || "Task Title"}
        </span>
        
        <button className="shrink-0 p-1.5 -mr-1.5 rounded-lg bg-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </button>
      </div>

      {/* Progress bar - Expanded */}
      <div className="flex items-center gap-3 px-3 py-2.5 border border-gray-200 bg-gray-50/50 rounded-full mt-2">
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <span className="text-xs text-gray-500 font-medium">{completedCount} out of {subTasks.length}</span>
        </div>
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-linear-to-r from-emerald-400 to-emerald-600 rounded-full" 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-xs text-gray-500 font-semibold">{progress}%</span>
      </div>

      {/* Checklist Items */}
      <div className="flex-1 mt-3 space-y-1 overflow-y-auto">
        {subTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="size-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6 text-gray-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
            <p className="text-sm text-gray-400 font-medium">No subtasks yet</p>
            <p className="text-xs text-gray-300 mt-1">Add subtasks from the left panel</p>
          </div>
        ) : (
          subTasks.map((task) => {
            const statusStyle = getStatusStyle(task.status);
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className={`size-5 shrink-0 ${task.status === "Done" ? "text-emerald-500" : "text-gray-300"}`}
                >
                  <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className={`flex-1 text-sm truncate ${task.status === "Done" ? "text-gray-500 line-through" : "text-gray-700"}`}>
                  {task.name}
                </span>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                  {task.status}
                </span>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Epic - if selected */}
      {epic && (
        <div className="flex items-center gap-2 p-2 -ml-2 rounded-lg mt-auto">
          <div className={`size-5 rounded-md ${epic.color} flex items-center justify-center`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3 text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </div>
          <span className="text-xs text-gray-500">Epic:</span>
          <span className="text-xs font-semibold text-gray-700">{epic.title}</span>
        </div>
      )}

      {/* Priority */}
      <div className="flex items-center gap-2 p-2 -ml-2 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-5 text-gray-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
        </svg>
        <span className="text-xs text-gray-500">Priority:</span>
        <span className={`text-xs font-semibold ${priority.textColor}`}>
          {priority.label}
        </span>
      </div>

      {/* Avatars */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex -space-x-2">
          {collaborators.length === 0 ? (
            <div className="size-7 rounded-full bg-linear-to-br from-gray-300 to-gray-400 border-2 border-white flex items-center justify-center">
              <span className="text-[10px] text-white font-medium">?</span>
            </div>
          ) : (
            <>
              {collaborators.slice(0, 4).map((collab) => (
                <motion.div
                  key={collab.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`size-7 rounded-full bg-linear-to-br ${colorMap[collab.color]} border-2 border-white flex items-center justify-center`}
                >
                  <span className="text-[10px] text-white font-medium">{collab.initials}</span>
                </motion.div>
              ))}
              {collaborators.length > 4 && (
                <div className="size-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                  <span className="text-[10px] text-gray-500 font-medium">+{collaborators.length - 4}</span>
                </div>
              )}
            </>
          )}
        </div>
        <span className="text-xs text-gray-400">
          {collaborators.length === 0 ? "Assign collaborators" : `${collaborators.length} member${collaborators.length !== 1 ? 's' : ''}`}
        </span>
      </div>
    </div>
  );
}

export default function CreateNewTaskModal({ 
  isOpen, 
  onClose, 
  onBack,
  onCreateTask,
  epics = defaultEpics,
  availableStatuses = defaultStatuses,
  availableCollaborators = defaultCollaborators,
}: CreateNewTaskModalProps) {
  const [title, setTitle] = useState("");
  const [selectedEpic, setSelectedEpic] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [isEpicDropdownOpen, setIsEpicDropdownOpen] = useState(false);
  const [showDescriptionTooltip, setShowDescriptionTooltip] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);
  const [newSubTaskName, setNewSubTaskName] = useState("");
  const [editingSubTaskId, setEditingSubTaskId] = useState<string | null>(null);
  const [selectedCollaborators, setSelectedCollaborators] = useState<Collaborator[]>([]);
  const [isCollaboratorsDropdownOpen, setIsCollaboratorsDropdownOpen] = useState(false);
  
  const titleInputRef = useRef<HTMLInputElement>(null);
  const subTaskInputRef = useRef<HTMLInputElement>(null);
  const maxDescriptionLength = 500;

  const selectedEpicData = epics.find(e => e.id === selectedEpic);
  const selectedPriorityData = priorities.find(p => p.id === priority) || priorities[1];

  // Focus title input when modal opens
  useEffect(() => {
    if (isOpen && titleInputRef.current) {
      setTimeout(() => titleInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    
    onCreateTask({
      title: title.trim(),
      epicId: selectedEpic,
      description: description.trim(),
      priority,
      subTasks,
      collaborators: selectedCollaborators,
    });

    // Reset form
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle("");
    setSelectedEpic(null);
    setDescription("");
    setPriority("medium");
    setIsEpicDropdownOpen(false);
    setFocusedField(null);
    setSubTasks([]);
    setNewSubTaskName("");
    setEditingSubTaskId(null);
    setSelectedCollaborators([]);
    setIsCollaboratorsDropdownOpen(false);
  };

  const handleToggleCollaborator = (collaborator: Collaborator) => {
    setSelectedCollaborators(prev => {
      const isSelected = prev.some(c => c.id === collaborator.id);
      if (isSelected) {
        return prev.filter(c => c.id !== collaborator.id);
      } else {
        return [...prev, collaborator];
      }
    });
  };

  const handleRemoveCollaborator = (collaboratorId: string) => {
    setSelectedCollaborators(prev => prev.filter(c => c.id !== collaboratorId));
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleBack = () => {
    resetForm();
    onBack();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.metaKey && title.trim()) {
      handleSubmit();
    }
  };

  const handleAddSubTask = () => {
    if (!newSubTaskName.trim()) return;
    
    const newTask: SubTask = {
      id: `subtask-${Date.now()}`,
      name: newSubTaskName.trim(),
      completed: false,
      status: "To Do",
    };
    
    setSubTasks([...subTasks, newTask]);
    setNewSubTaskName("");
    subTaskInputRef.current?.focus();
  };

  const handleToggleSubTask = (taskId: string) => {
    setSubTasks(subTasks.map(task => {
      if (task.id === taskId) {
        const newStatus = task.status === "Done" ? "To Do" : "Done";
        return { ...task, completed: newStatus === "Done", status: newStatus };
      }
      return task;
    }));
  };

  const handleChangeSubTaskStatus = (taskId: string, newStatus: string) => {
    setSubTasks(subTasks.map(task => {
      if (task.id === taskId) {
        return { ...task, status: newStatus, completed: newStatus === "Done" };
      }
      return task;
    }));
    setEditingSubTaskId(null);
  };

  const handleRemoveSubTask = (taskId: string) => {
    setSubTasks(subTasks.filter(task => task.id !== taskId));
  };

  // Count by status
  const statusCounts = subTasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 350 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-2xl border border-gray-200/80 w-[1100px] max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Header */}
            <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100 bg-linear-to-r from-indigo-50/50 to-purple-50/50">
              <motion.button
                onClick={handleBack}
                className="p-2 rounded-xl hover:bg-white/80 transition-all shadow-sm bg-white/50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-5 text-gray-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
              </motion.button>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">Create New Task</h3>
                <p className="text-sm text-gray-500 mt-0.5">Add a new task with subtasks to your project board</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 bg-white/60 px-2 py-1 rounded-lg">⌘ + Enter to save</span>
                <motion.button
                  onClick={handleClose}
                  className="p-2 rounded-xl hover:bg-white/80 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-5 text-gray-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </motion.button>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="flex h-[calc(90vh-180px)]">
              {/* Left Column - Form */}
              <div className="flex-1 p-6 space-y-5 overflow-y-auto border-r border-gray-100">
                {/* Title Field */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                    </svg>
                    Task Title
                    <span className="text-red-400 text-xs">*</span>
                  </label>
                  <input
                    ref={titleInputRef}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onFocus={() => setFocusedField("title")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="What needs to be done?"
                    className={`w-full px-4 py-3 text-base border-2 rounded-xl focus:outline-none transition-all placeholder:text-gray-400 ${
                      focusedField === "title" 
                        ? "border-indigo-500 ring-4 ring-indigo-500/10 bg-white" 
                        : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
                    }`}
                  />
                </motion.div>

                {/* Epic & Priority Row */}
                <motion.div 
                  className="grid grid-cols-2 gap-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {/* Epic Dropdown */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
                      </svg>
                      Epic
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsEpicDropdownOpen(!isEpicDropdownOpen);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-sm border-2 rounded-xl transition-all ${
                          isEpicDropdownOpen 
                            ? "border-indigo-500 ring-4 ring-indigo-500/10 bg-white" 
                            : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {selectedEpicData ? (
                            <>
                              <div className={`size-2.5 rounded-full ${selectedEpicData.color}`} />
                              <span className="text-gray-900 font-medium">{selectedEpicData.title}</span>
                            </>
                          ) : (
                            <>
                              <div className="size-2.5 rounded-full bg-gray-300" />
                              <span className="text-gray-400">Select epic</span>
                            </>
                          )}
                        </div>
                        <motion.svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                          stroke="currentColor"
                          className="size-4 text-gray-400"
                          animate={{ rotate: isEpicDropdownOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                        </motion.svg>
                      </button>

                      <AnimatePresence>
                        {isEpicDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.96 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-20 max-h-48 overflow-y-auto"
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEpic(null);
                                setIsEpicDropdownOpen(false);
                              }}
                              className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                                selectedEpic === null ? "bg-indigo-50/50" : ""
                              }`}
                            >
                              <div className="size-2.5 rounded-full bg-gray-300" />
                              <span className="text-sm text-gray-500 flex-1">No Epic</span>
                              {selectedEpic === null && (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4 text-indigo-500">
                                  <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                                </svg>
                              )}
                            </button>
                            <div className="h-px bg-gray-100 my-1" />
                            {epics.map((epic) => (
                              <button
                                key={epic.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEpic(epic.id);
                                  setIsEpicDropdownOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                                  selectedEpic === epic.id ? "bg-indigo-50/50" : ""
                                }`}
                              >
                                <div className={`size-2.5 rounded-full ${epic.color}`} />
                                <span className="text-sm text-gray-700 flex-1 font-medium">{epic.title}</span>
                                {selectedEpic === epic.id && (
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4 text-indigo-500">
                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Priority Selector */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
                      </svg>
                      Priority
                    </label>
                    <div className="flex gap-1.5">
                      {priorities.map((p) => (
                        <motion.button
                          key={p.id}
                          onClick={() => setPriority(p.id)}
                          className={`flex-1 py-2 px-1.5 text-xs font-medium rounded-lg border-2 transition-all ${
                            priority === p.id
                              ? `${p.color} text-white border-transparent shadow-md`
                              : "bg-gray-50/50 text-gray-600 border-gray-200 hover:border-gray-300"
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {p.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Subtasks Section */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                      </svg>
                      Subtasks
                      <span className="text-xs text-gray-400 font-normal">({subTasks.length})</span>
                    </label>
                    
                    {/* Status counts */}
                    {subTasks.length > 0 && (
                      <div className="flex items-center gap-2">
                        {Object.entries(statusCounts).map(([status, count]) => {
                          const style = getStatusStyle(status);
                          return (
                            <span key={status} className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}>
                              {status}: {count}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  
                  {/* Add subtask input */}
                  <div className="flex gap-2 mb-3">
                    <input
                      ref={subTaskInputRef}
                      type="text"
                      value={newSubTaskName}
                      onChange={(e) => setNewSubTaskName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSubTask();
                        }
                      }}
                      placeholder="Add a subtask..."
                      className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 bg-gray-50/50 hover:border-gray-300 transition-all placeholder:text-gray-400"
                    />
                    <motion.button
                      onClick={handleAddSubTask}
                      disabled={!newSubTaskName.trim()}
                      className="px-3 py-2 bg-indigo-600 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      whileHover={{ scale: newSubTaskName.trim() ? 1.02 : 1 }}
                      whileTap={{ scale: newSubTaskName.trim() ? 0.98 : 1 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </motion.button>
                  </div>

                  {/* Subtasks list with status dropdown */}
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    <AnimatePresence mode="popLayout">
                      {subTasks.map((task) => {
                        const statusStyle = getStatusStyle(task.status);
                        return (
                          <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg group border border-gray-100"
                          >
                            <button
                              onClick={() => handleToggleSubTask(task.id)}
                              className="shrink-0"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className={`size-5 transition-colors ${task.status === "Done" ? "text-emerald-500" : "text-gray-300 hover:text-gray-400"}`}
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <span className={`flex-1 text-sm ${task.status === "Done" ? "text-gray-500 line-through" : "text-gray-700"}`}>
                              {task.name}
                            </span>
                            
                            {/* Status Dropdown */}
                            <div className="relative">
                              <button
                                onClick={() => setEditingSubTaskId(editingSubTaskId === task.id ? null : task.id)}
                                className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all ${statusStyle.bg} ${statusStyle.text} hover:ring-2 hover:ring-offset-1`}
                              >
                                <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
                                {task.status}
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                </svg>
                              </button>
                              
                              <AnimatePresence>
                                {editingSubTaskId === task.id && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                                    className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-30 min-w-[120px]"
                                  >
                                    {availableStatuses.map((status) => {
                                      const style = getStatusStyle(status);
                                      return (
                                        <button
                                          key={status}
                                          onClick={() => handleChangeSubTaskStatus(task.id, status)}
                                          className={`w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-gray-50 transition-colors ${
                                            task.status === status ? "bg-gray-50" : ""
                                          }`}
                                        >
                                          <span className={`size-2 rounded-full ${style.dot}`} />
                                          <span className="text-xs text-gray-700">{status}</span>
                                          {task.status === status && (
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-3.5 ml-auto text-indigo-500">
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
                            
                            <button
                              onClick={() => handleRemoveSubTask(task.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 transition-all"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4 text-gray-400">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                  
                  {/* Info about subtasks going to columns */}
                  {subTasks.length > 0 && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <div className="flex items-start gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-blue-500 shrink-0 mt-0.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                        </svg>
                        <p className="text-xs text-blue-700">
                          Each subtask will be added to its respective column based on the status you select.
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* Collaborators Section */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.17 }}
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                    </svg>
                    Collaborators
                    {selectedCollaborators.length > 0 && (
                      <span className="text-xs text-gray-400 font-normal">({selectedCollaborators.length})</span>
                    )}
                  </label>
                  
                  {/* Selected collaborators */}
                  {selectedCollaborators.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      <AnimatePresence mode="popLayout">
                        {selectedCollaborators.map((collab) => (
                          <motion.div
                            key={collab.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="flex items-center gap-2 pl-1 pr-2 py-1 bg-gray-100 rounded-full group"
                          >
                            <div className={`size-6 rounded-full bg-linear-to-br ${colorMap[collab.color]} flex items-center justify-center`}>
                              <span className="text-[10px] text-white font-medium">{collab.initials}</span>
                            </div>
                            <span className="text-xs text-gray-700 font-medium">{collab.name}</span>
                            <button
                              onClick={() => handleRemoveCollaborator(collab.id)}
                              className="size-4 rounded-full hover:bg-gray-200 flex items-center justify-center transition-colors"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-3 text-gray-400">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Add collaborators dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsCollaboratorsDropdownOpen(!isCollaboratorsDropdownOpen)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-sm border-2 rounded-xl transition-all ${
                        isCollaboratorsDropdownOpen 
                          ? "border-indigo-500 ring-4 ring-indigo-500/10 bg-white" 
                          : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                        </svg>
                        <span className="text-gray-400">Add team members...</span>
                      </div>
                      <motion.svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        className="size-4 text-gray-400"
                        animate={{ rotate: isCollaboratorsDropdownOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                      </motion.svg>
                    </button>

                    <AnimatePresence>
                      {isCollaboratorsDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.96 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-20 max-h-56 overflow-y-auto"
                        >
                          {availableCollaborators.map((collab) => {
                            const isSelected = selectedCollaborators.some(c => c.id === collab.id);
                            return (
                              <button
                                key={collab.id}
                                onClick={() => handleToggleCollaborator(collab)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                                  isSelected ? "bg-indigo-50/50" : ""
                                }`}
                              >
                                <div className={`size-8 rounded-full bg-linear-to-br ${colorMap[collab.color]} flex items-center justify-center`}>
                                  <span className="text-xs text-white font-medium">{collab.initials}</span>
                                </div>
                                <div className="flex-1">
                                  <span className="text-sm text-gray-700 font-medium block">{collab.name}</span>
                                </div>
                                {isSelected && (
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5 text-indigo-500">
                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            );
                          })}

                          {availableCollaborators.length === 0 && (
                            <div className="px-3 py-4 text-center">
                              <p className="text-sm text-gray-400">No team members available</p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>

                {/* Description Field with Tooltip */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Tooltip 
                      content="Add details, requirements, or context for this task"
                      show={showDescriptionTooltip}
                    >
                      <label 
                        className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-help"
                        onMouseEnter={() => setShowDescriptionTooltip(true)}
                        onMouseLeave={() => setShowDescriptionTooltip(false)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                        </svg>
                        Description
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                        </svg>
                      </label>
                    </Tooltip>
                    <span className={`text-xs ${description.length > maxDescriptionLength * 0.9 ? "text-orange-500" : "text-gray-400"}`}>
                      {description.length}/{maxDescriptionLength}
                    </span>
                  </div>
                  <div className="relative">
                    <textarea
                      value={description}
                      onChange={(e) => {
                        if (e.target.value.length <= maxDescriptionLength) {
                          setDescription(e.target.value);
                        }
                      }}
                      onFocus={() => setFocusedField("description")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Describe the task in detail..."
                      rows={3}
                      className={`w-full px-4 py-3 text-sm border-2 rounded-xl focus:outline-none transition-all placeholder:text-gray-400 resize-none ${
                        focusedField === "description" 
                          ? "border-indigo-500 ring-4 ring-indigo-500/10 bg-white" 
                          : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
                      }`}
                    />
                  </div>
                </motion.div>

                {/* Hints */}
                <motion.div 
                  className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="size-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-indigo-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-800 mb-2">Pro Tips</h4>
                      <div className="space-y-1.5">
                        <p className="text-xs text-gray-500 flex items-start gap-2">
                          <span className="size-1 bg-gray-400 rounded-full mt-1.5 shrink-0" />
                          Be specific with your task title for better clarity
                        </p>
                        <p className="text-xs text-gray-500 flex items-start gap-2">
                          <span className="size-1 bg-gray-400 rounded-full mt-1.5 shrink-0" />
                          Link to an Epic for better organization and tracking
                        </p>
                        <p className="text-xs text-gray-500 flex items-start gap-2">
                          <span className="size-1 bg-gray-400 rounded-full mt-1.5 shrink-0" />
                          Set priority to help with scheduling and visibility
                        </p>
                        <p className="text-xs text-gray-500 flex items-start gap-2">
                          <span className="size-1 bg-gray-400 rounded-full mt-1.5 shrink-0" />
                          Add subtasks to break down complex work
                        </p>
                        <p className="text-xs text-gray-500 flex items-start gap-2">
                          <span className="size-1 bg-gray-400 rounded-full mt-1.5 shrink-0" />
                          Set subtask status to place them in the right column
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right Column - Live Preview */}
              <div className="w-[400px] bg-gray-50/80 p-6 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="size-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5 text-indigo-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Live Preview</span>
                  <span className="text-xs text-gray-400 ml-auto">Expanded view</span>
                </div>

                <div className="flex-1">
                  <PreviewCard
                    title={title}
                    epic={selectedEpicData}
                    priority={selectedPriorityData}
                    subTasks={subTasks}
                    collaborators={selectedCollaborators}
                  />
                </div>

                <div className="mt-4 p-3 bg-white rounded-xl border border-gray-200 text-center">
                  <p className="text-xs text-gray-500">
                    This is how your task will appear when expanded on the board
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-gray-100 bg-gray-50/80">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedEpicData && (
                  <motion.div 
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-gray-200"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <div className={`size-2 rounded-full ${selectedEpicData.color}`} />
                    <span className="text-xs text-gray-600">{selectedEpicData.title}</span>
                  </motion.div>
                )}
                {priority && (
                  <motion.div 
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${selectedPriorityData?.color}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <span className="text-xs text-white font-medium">{selectedPriorityData?.label}</span>
                  </motion.div>
                )}
                {subTasks.length > 0 && (
                  <motion.div 
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-gray-200"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                    </svg>
                    <span className="text-xs text-gray-600">{subTasks.length} subtask{subTasks.length !== 1 ? 's' : ''}</span>
                  </motion.div>
                )}
                {selectedCollaborators.length > 0 && (
                  <motion.div 
                    className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-lg border border-gray-200"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <div className="flex -space-x-1.5">
                      {selectedCollaborators.slice(0, 3).map((collab) => (
                        <div key={collab.id} className={`size-5 rounded-full bg-linear-to-br ${colorMap[collab.color]} border border-white flex items-center justify-center`}>
                          <span className="text-[8px] text-white font-medium">{collab.initials}</span>
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">{selectedCollaborators.length}</span>
                  </motion.div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleClose}
                  className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleSubmit}
                  disabled={!title.trim()}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/25 disabled:shadow-none"
                  whileHover={{ scale: title.trim() ? 1.02 : 1 }}
                  whileTap={{ scale: title.trim() ? 0.98 : 1 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Create Task
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
