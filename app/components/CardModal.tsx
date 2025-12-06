"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Types
export interface ChecklistItem {
    id: string;
    name: string;
    completed: boolean;
}

export interface Assignee {
    id: string;
    initials: string;
    name: string;
    color: "purple" | "blue" | "emerald";
    comments: number;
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
}

interface CardModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: CardData;
    selectedItem: ChecklistItem | null;
}

const colorMap = {
    purple: "from-purple-400 to-purple-600",
    blue: "from-blue-400 to-blue-600",
    emerald: "from-emerald-400 to-emerald-600",
};

export default function CardModal({ isOpen, onClose, data, selectedItem: initialSelectedItem }: CardModalProps) {
    const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(initialSelectedItem);
    const completedCount = data.checklist.filter((item) => item.completed).length;

    // Update selected item when prop changes
    if (initialSelectedItem && initialSelectedItem.id !== selectedItem?.id) {
        setSelectedItem(initialSelectedItem);
    }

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
                                <div className="p-4 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-linear-to-br from-indigo-400 to-indigo-600 flex items-center justify-center">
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
                                        <div>
                                            <h2 className="text-sm font-semibold text-gray-900">{data.title}</h2>
                                            <p className="text-xs text-gray-500">{data.description}</p>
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
                                    {data.checklist.map((item, index) => (
                                        <motion.button
                                            key={item.id}
                                            onClick={() => setSelectedItem(item)}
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
                                                className={`size-5 shrink-0 ${item.completed ? "text-emerald-500" : "text-gray-300"}`}
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm truncate ${item.completed ? "text-gray-700" : "text-gray-500"}`}>
                                                    {item.name}
                                                </p>
                                                <p className={`text-xs ${item.completed ? "text-emerald-600" : "text-gray-400"}`}>
                                                    {item.completed ? "Completed" : "Pending"}
                                                </p>
                                            </div>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            {/* Middle Column - Item Details */}
                            <div className="flex-1 flex flex-col">
                                {/* Header with close button */}
                                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">Task Details</h3>
                                    <button
                                        onClick={onClose}
                                        className="size-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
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

                                {/* Selected Item Content */}
                                <div className="flex-1 overflow-y-auto p-6">
                                    {selectedItem ? (
                                        <motion.div
                                            key={selectedItem.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {/* Status Badge */}
                                            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 ${selectedItem.completed ? "bg-emerald-50" : "bg-amber-50"
                                                }`}>
                                                {selectedItem.completed ? (
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 24 24"
                                                        fill="currentColor"
                                                        className="size-4 text-emerald-500"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                ) : (
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        strokeWidth="1.5"
                                                        stroke="currentColor"
                                                        className="size-4 text-amber-500"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                                        />
                                                    </svg>
                                                )}
                                                <span className={`text-sm font-medium ${selectedItem.completed ? "text-emerald-700" : "text-amber-700"
                                                    }`}>
                                                    {selectedItem.completed ? "Done" : "Pending"}
                                                </span>
                                            </div>

                                            {/* Title */}
                                            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedItem.name}</h2>

                                            {/* Description */}
                                            <div className="mb-6">
                                                <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
                                                <p className="text-gray-600 leading-relaxed">
                                                    This task involves implementing the {selectedItem.name.toLowerCase()} for the design system.
                                                    It includes creating comprehensive documentation, defining standards, and ensuring consistency
                                                    across all components.
                                                </p>
                                            </div>

                                            {/* Meta Info */}
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        strokeWidth="1.5"
                                                        stroke="currentColor"
                                                        className="size-5 text-gray-400"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5"
                                                        />
                                                    </svg>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Priority</p>
                                                        <p className="text-sm font-semibold text-red-600">{data.priority}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        strokeWidth="1.5"
                                                        stroke="currentColor"
                                                        className="size-5 text-gray-400"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                                        />
                                                    </svg>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Status</p>
                                                        <p className="text-sm font-semibold text-blue-600">{data.status}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-gray-400">
                                            <div className="text-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="1.5"
                                                    stroke="currentColor"
                                                    className="size-12 mx-auto mb-3 text-gray-300"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z"
                                                    />
                                                </svg>
                                                <p className="text-sm">Select a task to view details</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                {selectedItem && (
                                    <div className="p-4 border-t border-gray-100 flex gap-3">
                                        <button className="flex-1 px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors">
                                            {selectedItem.completed ? "Mark as Pending" : "Mark as Done"}
                                        </button>
                                        <button className="px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">
                                            Edit
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Collaborators */}
                            <div className="w-72 border-l border-gray-100 flex flex-col bg-gray-50/30">
                                {/* Header */}
                                <div className="p-4 border-b border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700">Collaborators</h3>
                                    <p className="text-xs text-gray-400">{data.assignees.length} members assigned</p>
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
                                <div className="p-4 border-t border-gray-100">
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
