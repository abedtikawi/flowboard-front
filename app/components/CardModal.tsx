"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Types
export interface ChecklistItem {
    id: string;
    name: string;
    completed: boolean;
}

export interface SubtaskData {
    id: string;
    status: string;
    priority: string;
    description?: string;
    title?: string;
}

export interface Assignee {
    id: string;
    initials: string;
    name: string;
    color: "purple" | "blue" | "emerald";
    comments: number;
}

export interface CardDataEpic {
    id: string;
    title: string;
    color: string;
}

export interface CardData {
    id: string;
    title: string;
    description: string;
    priority: string;
    status: string;
    progress: number;
    checklist: ChecklistItem[];
    assignees: Assignee[];
    epic?: CardDataEpic;
}

export interface StatusOption {
    id: string;
    title: string;
    color: string;
}

interface CardModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: CardData;
    selectedItem: ChecklistItem | null;
    availableStatuses: StatusOption[];
    // Map of subtask ID -> subtask data (status, priority)
    subtasksDataMap?: Record<string, SubtaskData>;
    // Parent ticket callbacks
    onStatusChange?: (ticketId: string, newStatus: string) => void;
    onPriorityChange?: (ticketId: string, newPriority: string) => void;
    onDescriptionChange?: (ticketId: string, description: string) => void;
    onTitleChange?: (ticketId: string, title: string) => void;
    // Subtask callbacks
    onSubtaskStatusChange?: (subtaskId: string, newStatus: string) => void;
    onSubtaskPriorityChange?: (subtaskId: string, newPriority: string) => void;
    onSubtaskDescriptionChange?: (subtaskId: string, description: string) => void;
    onSubtaskTitleChange?: (subtaskId: string, title: string) => void;
    onChecklistItemToggle?: (ticketId: string, itemId: string, completed: boolean, newStatus?: string) => void;
    onOpenAddSubtask?: () => void;
}

const colorMap = {
    purple: "from-purple-400 to-purple-600",
    blue: "from-blue-400 to-blue-600",
    emerald: "from-emerald-400 to-emerald-600",
};

// Priority options
const priorityOptions = [
    { id: "low", label: "Low", color: "bg-gray-400", textColor: "text-gray-600" },
    { id: "medium", label: "Medium", color: "bg-blue-500", textColor: "text-blue-600" },
    { id: "high", label: "High", color: "bg-orange-500", textColor: "text-orange-600" },
    { id: "urgent", label: "Urgent", color: "bg-red-500", textColor: "text-red-600" },
];

// Convert Tailwind bg color to text color
const getTextColorFromBg = (bgColor: string): string => {
    const colorMatch = bgColor.match(/bg-(\w+)-(\d+)/);
    if (colorMatch) {
        const [, colorName] = colorMatch;
        return `text-${colorName}-700`;
    }
    return "text-gray-700";
};

// Convert Tailwind bg color to lighter bg for badge
const getLightBgFromColor = (bgColor: string): string => {
    const colorMatch = bgColor.match(/bg-(\w+)-(\d+)/);
    if (colorMatch) {
        const [, colorName] = colorMatch;
        return `bg-${colorName}-100`;
    }
    return "bg-gray-100";
};

// Get priority style
const getPriorityStyle = (priority: string) => {
    const normalizedPriority = priority.toLowerCase();
    const found = priorityOptions.find(p => p.id === normalizedPriority || p.label.toLowerCase() === normalizedPriority);
    return found || priorityOptions[1]; // Default to medium
};

export default function CardModal({ 
    isOpen, 
    onClose, 
    data, 
    selectedItem: initialSelectedItem,
    availableStatuses,
    subtasksDataMap = {},
    onStatusChange,
    onPriorityChange,
    onDescriptionChange,
    onTitleChange,
    onSubtaskStatusChange,
    onSubtaskPriorityChange,
    onSubtaskDescriptionChange,
    onSubtaskTitleChange,
    onChecklistItemToggle,
    onOpenAddSubtask,
}: CardModalProps) {
    // Generate status style from available statuses
    const getStatusStyle = useMemo(() => {
        return (status: string) => {
            const found = availableStatuses.find(s => s.title === status);
            if (found) {
                return {
                    dot: found.color,
                    textColor: getTextColorFromBg(found.color),
                    bgColor: getLightBgFromColor(found.color),
                };
            }
            return { dot: "bg-gray-400", textColor: "text-gray-700", bgColor: "bg-gray-100" };
        };
    }, [availableStatuses]);
    const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(initialSelectedItem);
    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
    const [localChecklist, setLocalChecklist] = useState(data.checklist);
    
    // Get current subtask data when an item is selected - make it reactive
    const currentSubtaskData = useMemo(() => {
        if (!selectedItem) return undefined;
        return subtasksDataMap[selectedItem.id];
    }, [selectedItem?.id, subtasksDataMap]);
    
    // Original values - computed reactively from subtasksDataMap
    const originalStatus = useMemo(() => {
        if (selectedItem && currentSubtaskData?.status) {
            return currentSubtaskData.status;
        }
        return data.status;
    }, [selectedItem, currentSubtaskData?.status, data.status]);
    
    const originalPriority = useMemo(() => {
        if (selectedItem && currentSubtaskData?.priority) {
            return currentSubtaskData.priority;
        }
        return data.priority;
    }, [selectedItem, currentSubtaskData?.priority, data.priority]);
    
    const originalSubtaskDescription = useMemo(() => {
        return currentSubtaskData?.description || "";
    }, [currentSubtaskData?.description]);
    
    const originalSubtaskTitle = useMemo(() => {
        if (currentSubtaskData?.title) {
            return currentSubtaskData.title;
        }
        return selectedItem?.name || "";
    }, [currentSubtaskData?.title, selectedItem?.name]);
    
    // Pending changes state - track what user wants to change before applying
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);
    const [pendingPriority, setPendingPriority] = useState<string | null>(null);
    
    // Current displayed values (pending or original) - reactive
    const currentStatus = pendingStatus ?? originalStatus;
    const currentPriority = pendingPriority ?? originalPriority;
    
    // Calculate completed count using actual subtask status from subtasksDataMap
    const completedCount = localChecklist.filter((item) => {
        const subtaskData = subtasksDataMap[item.id];
        return subtaskData ? subtaskData.status === "Done" : item.completed;
    }).length;
    
    // Title editing state
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(selectedItem ? originalSubtaskTitle : data.title);
    
    // Description editing state
    const [isEditingDescription, setIsEditingDescription] = useState(false);
    const [editedDescription, setEditedDescription] = useState(
        selectedItem ? originalSubtaskDescription : (data.description || "")
    );
    
    // Check if there are pending changes (for both parent and subtask)
    const hasChanges = useMemo(() => {
        return (
            pendingStatus !== null ||
            pendingPriority !== null ||
            (isEditingDescription && editedDescription !== (selectedItem ? originalSubtaskDescription : (data.description || ""))) ||
            (isEditingTitle && editedTitle !== (selectedItem ? originalSubtaskTitle : data.title))
        );
    }, [pendingStatus, pendingPriority, isEditingDescription, editedDescription, originalSubtaskDescription, data.description, selectedItem, isEditingTitle, editedTitle, originalSubtaskTitle, data.title]);

    // Sync local checklist when data changes
    useEffect(() => {
        setLocalChecklist(data.checklist);
    }, [data.checklist]);

    // Sync description and title when data changes or selected item changes
    useEffect(() => {
        if (selectedItem) {
            const subtaskData = subtasksDataMap[selectedItem.id];
            setEditedDescription(subtaskData?.description || "");
            setEditedTitle(subtaskData?.title || selectedItem.name);
        } else {
            setEditedDescription(data.description || "");
            setEditedTitle(data.title);
        }
    }, [data.description, data.title, selectedItem?.id, subtasksDataMap]);
    
    // Reset pending changes when original values change to match pending (mutation completed)
    useEffect(() => {
        // If we have a pending status and the original status now matches it, clear pending (mutation succeeded)
        if (pendingStatus !== null && originalStatus.toLowerCase() === pendingStatus.toLowerCase()) {
            setPendingStatus(null);
        }
        // If we have a pending priority and the original priority now matches it, clear pending (mutation succeeded)
        // pendingPriority is stored as priority ID (e.g., "low"), so we need to compare with originalPriority's ID
        if (pendingPriority !== null) {
            const originalPriorityId = getPriorityStyle(originalPriority).id;
            if (originalPriorityId === pendingPriority) {
                setPendingPriority(null);
            }
        }
    }, [originalStatus, originalPriority, pendingStatus, pendingPriority]);

    // Sync selected item when modal opens or initialSelectedItem changes
    useEffect(() => {
        if (isOpen && initialSelectedItem) {
            setSelectedItem(initialSelectedItem);
            // Reset pending changes when selecting a new item
            setPendingStatus(null);
            setPendingPriority(null);
        }
    }, [isOpen, initialSelectedItem]);

    // Reset pending changes when selected item changes
    useEffect(() => {
        setPendingStatus(null);
        setPendingPriority(null);
        setIsEditingDescription(false);
        setIsEditingTitle(false);
        if (selectedItem) {
            const subtaskData = subtasksDataMap[selectedItem.id];
            setEditedDescription(subtaskData?.description || "");
            setEditedTitle(subtaskData?.title || selectedItem.name);
        } else {
            setEditedDescription(data.description || "");
            setEditedTitle(data.title);
        }
    }, [selectedItem?.id]);

    // Reset selection when modal closes
    useEffect(() => {
        if (!isOpen) {
            setSelectedItem(null);
            setIsStatusDropdownOpen(false);
            setIsPriorityDropdownOpen(false);
            setIsEditingDescription(false);
            setIsEditingTitle(false);
            setPendingStatus(null);
            setPendingPriority(null);
        }
    }, [isOpen]);

    // Keyboard navigation for switching between items
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && (isStatusDropdownOpen || isPriorityDropdownOpen)) {
                setIsStatusDropdownOpen(false);
                setIsPriorityDropdownOpen(false);
                return;
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                const currentIndex = selectedItem
                    ? localChecklist.findIndex(item => item.id === selectedItem.id)
                    : -1;

                let newIndex: number;
                if (e.key === "ArrowUp") {
                    newIndex = currentIndex <= 0 ? localChecklist.length - 1 : currentIndex - 1;
                } else {
                    newIndex = currentIndex >= localChecklist.length - 1 ? 0 : currentIndex + 1;
                }

                setSelectedItem(localChecklist[newIndex]);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, selectedItem, localChecklist, isStatusDropdownOpen, isPriorityDropdownOpen]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        if (!isStatusDropdownOpen && !isPriorityDropdownOpen) return;
        
        const handleClickOutside = () => {
            setIsStatusDropdownOpen(false);
            setIsPriorityDropdownOpen(false);
        };
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [isStatusDropdownOpen, isPriorityDropdownOpen]);

    const currentPriorityStyle = getPriorityStyle(currentPriority);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[600px] overflow-hidden flex"
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            transition={{
                                type: "spring",
                                damping: 25,
                                stiffness: 300,
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Left Column - Tickets/Checklist */}
                            <div className="w-72 border-r border-gray-100 flex flex-col bg-gray-50/50">
                                {/* Header */}
                                <div className="p-4 border-b border-gray-100 h-[88px] flex flex-col justify-center">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-linear-to-br from-indigo-400 to-indigo-600 flex items-center justify-center shrink-0">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                className="size-4 text-white"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5"
                                                />
                                            </svg>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h2 className="text-sm font-semibold text-gray-900 truncate">{data.title}</h2>
                                            {data.epic && (
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <div className={`size-3 rounded ${data.epic.color} flex items-center justify-center`}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="size-2 text-white">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
                                                        </svg>
                                                    </div>
                                                    <span className="text-xs text-gray-500 truncate">{data.epic.title}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Progress */}
                                <div className="px-4 py-3 border-b border-gray-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-gray-500 font-medium">Progress</span>
                                        <span className="text-xs text-gray-700 font-semibold">{data.progress}%</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-linear-to-r from-emerald-400 to-emerald-600 rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${data.progress}%` }}
                                            transition={{ duration: 0.5, delay: 0.2 }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">{completedCount} of {data.checklist.length} completed</p>
                                </div>

                                {/* Tickets List */}
                                <div className="flex-1 overflow-y-auto p-2">
                                    <p className="text-xs text-gray-400 font-medium px-2 py-2">TASKS</p>
                                    {localChecklist.map((item, index) => {
                                        // Get actual completed state from subtask data (if exists) or fall back to checklist
                                        const subtaskData = subtasksDataMap[item.id];
                                        const isCompleted = subtaskData ? subtaskData.status === "Done" : item.completed;
                                        
                                        return (
                                            <motion.button
                                                key={item.id}
                                                onClick={() => setSelectedItem({ ...item, completed: isCompleted })}
                                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${selectedItem?.id === item.id
                                                    ? "bg-white shadow-sm ring-1 ring-gray-200"
                                                    : "hover:bg-white/50"
                                                    }`}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ duration: 0.2, delay: index * 0.05 }}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="currentColor"
                                                    className={`size-5 shrink-0 ${isCompleted ? "text-emerald-500" : "text-gray-300"}`}
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm truncate ${isCompleted ? "text-gray-700" : "text-gray-500"}`}>
                                                        {item.name}
                                                    </p>
                                                    <p className={`text-xs ${isCompleted ? "text-emerald-600" : "text-gray-400"}`}>
                                                        {isCompleted ? "Completed" : "Pending"}
                                                    </p>
                                                </div>
                                            </motion.button>
                                        );
                                    })}

                                    {/* Add New Task Button */}
                                    <motion.button
                                        onClick={onOpenAddSubtask}
                                        className="size-8 mx-auto mt-2 flex items-center justify-center rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.2, delay: data.checklist.length * 0.05 }}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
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
                                    </motion.button>
                                </div>
                            </div>

                            {/* Middle Column - Item Details */}
                            <div className="flex-1 flex flex-col">
                                {/* Header */}
                                <div className="p-4 border-b border-gray-100 h-[88px] flex items-center">
                                    <h3 className="text-lg font-semibold text-gray-900">Task Details</h3>
                                </div>

                                {/* Status & Priority Controls - Always visible */}
                                <div className="px-6 py-3 border-b border-gray-100 flex gap-3">
                                    {/* Status Dropdown */}
                                    <div className="relative flex-1">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsStatusDropdownOpen(!isStatusDropdownOpen);
                                                setIsPriorityDropdownOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors ${
                                                pendingStatus !== null ? "bg-indigo-50 ring-1 ring-indigo-200" : "bg-gray-50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className={`size-2 rounded-full ${getStatusStyle(currentStatus).dot}`} />
                                                <div className="text-left">
                                                    <p className="text-[10px] text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                                        {selectedItem ? "Subtask Status" : "Status"}
                                                        {pendingStatus !== null && (
                                                            <span className="size-1.5 rounded-full bg-indigo-500" />
                                                        )}
                                                    </p>
                                                    <p className={`text-xs font-semibold ${getStatusStyle(currentStatus).textColor}`}>
                                                        {currentStatus}
                                                    </p>
                                                </div>
                                            </div>
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="2"
                                                stroke="currentColor"
                                                className={`size-3.5 text-gray-400 transition-transform ${isStatusDropdownOpen ? "rotate-180" : ""}`}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                            </svg>
                                        </button>
                                        
                                        {/* Status Dropdown Menu */}
                                        <AnimatePresence>
                                            {isStatusDropdownOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
                                                >
                                                    {availableStatuses.map((status) => {
                                                        const style = getStatusStyle(status.title);
                                                        return (
                                                            <button
                                                                key={status.id}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (selectedItem) {
                                                                        // Set pending status (will be applied when user clicks Apply)
                                                                        // Compare case-insensitively to handle format differences
                                                                        const isSameStatus = status.title.toLowerCase() === originalStatus.toLowerCase();
                                                                        setPendingStatus(isSameStatus ? null : status.title);
                                                                    } else {
                                                                        // Change parent ticket status immediately
                                                                        onStatusChange?.(data.id, status.title);
                                                                    }
                                                                    setIsStatusDropdownOpen(false);
                                                                }}
                                                                className={`w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                                                                    currentStatus === status.title ? "bg-gray-50" : ""
                                                                }`}
                                                            >
                                                                <div className={`size-2 rounded-full ${status.color}`} />
                                                                <span className={`text-xs font-medium ${style.textColor}`}>
                                                                    {status.title}
                                                                </span>
                                                                {currentStatus === status.title && (
                                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-3.5 ml-auto text-emerald-500">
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

                                    {/* Priority Dropdown */}
                                    <div className="relative flex-1">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsPriorityDropdownOpen(!isPriorityDropdownOpen);
                                                setIsStatusDropdownOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors ${
                                                pendingPriority !== null ? "bg-indigo-50 ring-1 ring-indigo-200" : "bg-gray-50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className={`size-2 rounded-full ${currentPriorityStyle.color}`} />
                                                <div className="text-left">
                                                    <p className="text-[10px] text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                                        {selectedItem ? "Subtask Priority" : "Priority"}
                                                        {pendingPriority !== null && (
                                                            <span className="size-1.5 rounded-full bg-indigo-500" />
                                                        )}
                                                    </p>
                                                    <p className={`text-xs font-semibold ${currentPriorityStyle.textColor}`}>
                                                        {currentPriorityStyle.label}
                                                    </p>
                                                </div>
                                            </div>
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="2"
                                                stroke="currentColor"
                                                className={`size-3.5 text-gray-400 transition-transform ${isPriorityDropdownOpen ? "rotate-180" : ""}`}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                            </svg>
                                        </button>
                                        
                                        {/* Priority Dropdown Menu */}
                                        <AnimatePresence>
                                            {isPriorityDropdownOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
                                                >
                                                    {priorityOptions.map((priority) => (
                                                        <button
                                                            key={priority.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (selectedItem) {
                                                                    // Set pending priority (will be applied when user clicks Apply)
                                                                    const originalPriorityId = getPriorityStyle(originalPriority).id;
                                                                    setPendingPriority(priority.id === originalPriorityId ? null : priority.id);
                                                                } else {
                                                                    // Change parent ticket priority immediately
                                                                    onPriorityChange?.(data.id, priority.id);
                                                                }
                                                                setIsPriorityDropdownOpen(false);
                                                            }}
                                                            className={`w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                                                                currentPriorityStyle.id === priority.id ? "bg-gray-50" : ""
                                                            }`}
                                                        >
                                                            <div className={`size-2 rounded-full ${priority.color}`} />
                                                            <span className={`text-xs font-medium ${priority.textColor}`}>
                                                                {priority.label}
                                                            </span>
                                                            {currentPriorityStyle.id === priority.id && (
                                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-3.5 ml-auto text-emerald-500">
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

                                {/* Selected Item Content */}
                                <div className="flex-1 overflow-y-auto p-6">
                                    {selectedItem ? (
                                        <motion.div
                                            key={selectedItem.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {/* Title - Editable */}
                                            <div className="mb-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-sm font-semibold text-gray-700">Title</h4>
                                                    {!isEditingTitle && (
                                                        <button
                                                            onClick={() => setIsEditingTitle(true)}
                                                            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                            </svg>
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                                
                                                {isEditingTitle ? (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            value={editedTitle}
                                                            onChange={(e) => setEditedTitle(e.target.value)}
                                                            placeholder="Enter task title..."
                                                            className="w-full px-3 py-2.5 text-2xl font-bold text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                                            autoFocus
                                                        />
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setEditedTitle(selectedItem ? originalSubtaskTitle : data.title);
                                                                    setIsEditingTitle(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    if (selectedItem) {
                                                                        onSubtaskTitleChange?.(selectedItem.id, editedTitle);
                                                                    }
                                                                    setIsEditingTitle(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                                            >
                                                                Save
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <h2 className="text-2xl font-bold text-gray-900">{selectedItem ? originalSubtaskTitle : data.title}</h2>
                                                )}
                                            </div>

                                            {/* Description */}
                                            <div className="mb-6">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-sm font-semibold text-gray-700">Description</h4>
                                                    {!isEditingDescription && (
                                                        <button
                                                            onClick={() => setIsEditingDescription(true)}
                                                            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                            </svg>
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                                
                                                {isEditingDescription ? (
                                                    <div className="space-y-2">
                                                        <textarea
                                                            value={editedDescription}
                                                            onChange={(e) => setEditedDescription(e.target.value)}
                                                            placeholder="Add a description for this task..."
                                                            rows={4}
                                                            className="w-full px-3 py-2.5 text-sm text-gray-700 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                                            autoFocus
                                                        />
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setEditedDescription(selectedItem ? originalSubtaskDescription : (data.description || ""));
                                                                    setIsEditingDescription(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    if (selectedItem) {
                                                                        onSubtaskDescriptionChange?.(selectedItem.id, editedDescription);
                                                                    } else {
                                                                        onDescriptionChange?.(data.id, editedDescription);
                                                                    }
                                                                    setIsEditingDescription(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                                            >
                                                                Save
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : editedDescription && editedDescription.trim() ? (
                                                    <p className="text-gray-600 leading-relaxed">
                                                        {editedDescription}
                                                    </p>
                                                ) : (
                                                    <button
                                                        onClick={() => setIsEditingDescription(true)}
                                                        className="w-full flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-dashed border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-colors group"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400 group-hover:text-indigo-500">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                                        </svg>
                                                        <span className="text-sm text-gray-400 group-hover:text-gray-600">Add a description</span>
                                                    </button>
                                                )}
                                            </div>

                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {/* Title - Editable for parent ticket */}
                                            <div className="mb-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-sm font-semibold text-gray-700">Title</h4>
                                                    {!isEditingTitle && (
                                                        <button
                                                            onClick={() => setIsEditingTitle(true)}
                                                            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                            </svg>
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                                
                                                {isEditingTitle ? (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            value={editedTitle}
                                                            onChange={(e) => setEditedTitle(e.target.value)}
                                                            placeholder="Enter task title..."
                                                            className="w-full px-3 py-2.5 text-2xl font-bold text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                                            autoFocus
                                                        />
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setEditedTitle(data.title);
                                                                    setIsEditingTitle(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    onTitleChange?.(data.id, editedTitle);
                                                                    setIsEditingTitle(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                                            >
                                                                Save
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <h2 className="text-2xl font-bold text-gray-900">{data.title}</h2>
                                                )}
                                            </div>

                                            {/* Description for parent ticket */}
                                            <div className="mb-6">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-sm font-semibold text-gray-700">Description</h4>
                                                    {!isEditingDescription && (
                                                        <button
                                                            onClick={() => setIsEditingDescription(true)}
                                                            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-3.5">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                            </svg>
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                                
                                                {isEditingDescription ? (
                                                    <div className="space-y-2">
                                                        <textarea
                                                            value={editedDescription}
                                                            onChange={(e) => setEditedDescription(e.target.value)}
                                                            placeholder="Add a description for this task..."
                                                            rows={4}
                                                            className="w-full px-3 py-2.5 text-sm text-gray-700 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                                            autoFocus
                                                        />
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setEditedDescription(data.description || "");
                                                                    setIsEditingDescription(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    onDescriptionChange?.(data.id, editedDescription);
                                                                    setIsEditingDescription(false);
                                                                }}
                                                                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                                            >
                                                                Save
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : editedDescription && editedDescription.trim() ? (
                                                    <p className="text-gray-600 leading-relaxed">
                                                        {editedDescription}
                                                    </p>
                                                ) : (
                                                    <button
                                                        onClick={() => setIsEditingDescription(true)}
                                                        className="w-full flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-dashed border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-colors group"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4 text-gray-400 group-hover:text-indigo-500">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                                        </svg>
                                                        <span className="text-sm text-gray-400 group-hover:text-gray-600">Add a description</span>
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Action Buttons - Apply/Discard Changes (only shows when there are pending changes) */}
                                <div className="p-4 border-t border-gray-100 h-[73px] flex items-center gap-2">
                                    <AnimatePresence>
                                        {hasChanges && (
                                            <>
                                                <motion.button
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -10 }}
                                                    transition={{ duration: 0.2 }}
                                                    onClick={() => {
                                                        // Discard all pending changes
                                                        setPendingStatus(null);
                                                        setPendingPriority(null);
                                                        setEditedDescription(selectedItem ? originalSubtaskDescription : (data.description || ""));
                                                        setEditedTitle(selectedItem ? originalSubtaskTitle : data.title);
                                                        setIsEditingDescription(false);
                                                        setIsEditingTitle(false);
                                                    }}
                                                    className="px-4 py-2.5 text-sm font-medium rounded-lg transition-colors border border-gray-200 text-gray-600 hover:bg-gray-50"
                                                >
                                                    Discard
                                                </motion.button>
                                                <motion.button
                                                    initial={{ opacity: 0, x: 10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 10 }}
                                                    transition={{ duration: 0.2, delay: 0.05 }}
                                                    onClick={() => {
                                                        // Apply all pending changes
                                                        // Note: Don't reset pending states here - let useEffect handle it when mutations complete
                                                        if (pendingStatus !== null && selectedItem) {
                                                            onSubtaskStatusChange?.(selectedItem.id, pendingStatus);
                                                            const isNowCompleted = pendingStatus === "Done";
                                                            setLocalChecklist(prev => 
                                                                prev.map(item => 
                                                                    item.id === selectedItem.id 
                                                                        ? { ...item, completed: isNowCompleted }
                                                                        : item
                                                                )
                                                            );
                                                            onChecklistItemToggle?.(data.id, selectedItem.id, isNowCompleted, pendingStatus);
                                                        }
                                                        if (pendingPriority !== null && selectedItem) {
                                                            onSubtaskPriorityChange?.(selectedItem.id, pendingPriority);
                                                        }
                                                        if (isEditingDescription && editedDescription !== (selectedItem ? originalSubtaskDescription : (data.description || ""))) {
                                                            if (selectedItem) {
                                                                onSubtaskDescriptionChange?.(selectedItem.id, editedDescription);
                                                            } else {
                                                                onDescriptionChange?.(data.id, editedDescription);
                                                            }
                                                            setIsEditingDescription(false);
                                                        }
                                                        if (isEditingTitle && editedTitle !== (selectedItem ? originalSubtaskTitle : data.title)) {
                                                            if (selectedItem) {
                                                                onSubtaskTitleChange?.(selectedItem.id, editedTitle);
                                                            } else {
                                                                onTitleChange?.(data.id, editedTitle);
                                                            }
                                                            setIsEditingTitle(false);
                                                        }
                                                        // Pending states will be reset by useEffect when mutations complete and original values update
                                                    }}
                                                    className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center gap-2"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="size-4">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                                    </svg>
                                                    Apply Changes
                                                </motion.button>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Right Column - Collaborators */}
                            <div className="w-72 border-l border-gray-100 flex flex-col bg-gray-50/30">
                                {/* Header with close button */}
                                <div className="p-4 border-b border-gray-100 h-[88px] flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <h3 className="text-sm font-semibold text-gray-700">Collaborators</h3>
                                        <p className="text-xs text-gray-400">{data.assignees.length} members assigned</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="size-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="2"
                                            stroke="currentColor"
                                            className="size-4 text-gray-500"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M6 18 18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>

                                {/* Collaborators List */}
                                <div className="flex-1 overflow-y-auto p-2">
                                    {data.assignees.map((assignee, index) => (
                                        <motion.div
                                            key={assignee.id}
                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/50 transition-colors"
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.2, delay: index * 0.05 }}
                                        >
                                            {/* Avatar */}
                                            <div className={`size-10 rounded-full bg-linear-to-br ${colorMap[assignee.color]} flex items-center justify-center shrink-0`}>
                                                <span className="text-sm text-white font-medium">{assignee.initials}</span>
                                            </div>

                                            {/* Name */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{assignee.name}</p>
                                                <p className="text-xs text-gray-400">Team Member</p>
                                            </div>

                                            {/* Comments */}
                                            <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded-full">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="1.5"
                                                    stroke="currentColor"
                                                    className="size-4 text-gray-500"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
                                                    />
                                                </svg>
                                                <span className="text-xs font-medium text-gray-600">{assignee.comments}</span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Add Collaborator Button */}
                                <div className="p-4 border-t border-gray-100 h-[73px] flex items-center">
                                    <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed border-gray-300 text-gray-500 text-sm font-medium rounded-lg hover:bg-white hover:border-gray-400 transition-colors">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            className="size-4"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z"
                                            />
                                        </svg>
                                        Add Collaborator
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
