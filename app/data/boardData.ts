import { Column, Ticket } from "../components/Board";

// Sample assignees data
export const assignees = {
  john: { id: "1", initials: "JD", name: "John Doe", color: "purple" as const, comments: 5 },
  anna: { id: "2", initials: "AK", name: "Anna Kim", color: "blue" as const, comments: 3 },
  mike: { id: "3", initials: "MR", name: "Mike Ross", color: "emerald" as const, comments: 2 },
};

// Sample tickets organized by status
export const tickets: Record<string, Ticket[]> = {
  todo: [
    {
      id: "ticket-1",
      title: "Research competitor analysis",
      description: "Analyze top 5 competitors and create a comparison report",
      priority: "high",
      status: "To Do",
      progress: 25,
      checklist: [
        { id: "1-1", name: "Identify competitors", completed: true },
        { id: "1-2", name: "Analyze features", completed: false },
        { id: "1-3", name: "Create comparison matrix", completed: false },
        { id: "1-4", name: "Write report", completed: false },
      ],
      assignees: [
        { ...assignees.john, comments: 5 },
        { ...assignees.anna, comments: 3 },
      ],
      tags: ["Research", "Strategy"],
      dueDate: "Dec 15",
    },
    {
      id: "ticket-2",
      title: "Update design system docs",
      description: "Update the design system documentation with new components",
      priority: "medium",
      status: "To Do",
      progress: 50,
      checklist: [
        { id: "2-1", name: "Review current docs", completed: true },
        { id: "2-2", name: "Update components", completed: true },
        { id: "2-3", name: "Add new examples", completed: false },
        { id: "2-4", name: "Publish changes", completed: false },
      ],
      assignees: [{ ...assignees.mike, comments: 2 }],
      tags: ["Documentation"],
    },
  ],
  inProgress: [
    {
      id: "ticket-3",
      title: "Implement auth flow",
      description: "Add OAuth2 login with Google and GitHub providers",
      priority: "urgent",
      status: "In Progress",
      progress: 75,
      checklist: [
        { id: "3-1", name: "Setup OAuth providers", completed: true },
        { id: "3-2", name: "Implement login flow", completed: true },
        { id: "3-3", name: "Add session management", completed: true },
        { id: "3-4", name: "Test and debug", completed: false },
      ],
      assignees: [{ ...assignees.john, comments: 8 }],
      tags: ["Development", "Backend"],
      dueDate: "Dec 10",
    },
    {
      id: "ticket-4",
      title: "Design dashboard layout",
      description: "Create new dashboard layout with improved UX",
      priority: "high",
      status: "In Progress",
      progress: 50,
      checklist: [
        { id: "4-1", name: "Create wireframes", completed: true },
        { id: "4-2", name: "Design mockups", completed: true },
        { id: "4-3", name: "Get feedback", completed: false },
        { id: "4-4", name: "Finalize design", completed: false },
      ],
      assignees: [
        { ...assignees.anna, comments: 12 },
        { ...assignees.mike, comments: 4 },
      ],
      tags: ["Design", "UI/UX"],
    },
  ],
  review: [
    {
      id: "ticket-5",
      title: "API optimization",
      description: "Reduce response time for /api/users endpoint",
      priority: "medium",
      status: "In Review",
      progress: 100,
      checklist: [
        { id: "5-1", name: "Profile performance", completed: true },
        { id: "5-2", name: "Identify bottlenecks", completed: true },
        { id: "5-3", name: "Implement caching", completed: true },
        { id: "5-4", name: "Measure improvements", completed: true },
      ],
      assignees: [{ ...assignees.john, comments: 5 }],
      tags: ["Backend", "Performance"],
      dueDate: "Dec 8",
    },
  ],
  done: [
    {
      id: "ticket-6",
      title: "Setup project repository",
      description: "Initialize the project repository with proper structure",
      priority: "low",
      status: "Done",
      progress: 100,
      checklist: [
        { id: "6-1", name: "Create repo", completed: true },
        { id: "6-2", name: "Setup CI/CD", completed: true },
        { id: "6-3", name: "Add team members", completed: true },
        { id: "6-4", name: "Configure branch rules", completed: true },
      ],
      assignees: [{ ...assignees.john, comments: 2 }],
    },
    {
      id: "ticket-7",
      title: "Mobile app wireframes",
      description: "Create wireframes for the mobile application",
      priority: "medium",
      status: "Done",
      progress: 100,
      checklist: [
        { id: "7-1", name: "Research patterns", completed: true },
        { id: "7-2", name: "Sketch ideas", completed: true },
        { id: "7-3", name: "Create wireframes", completed: true },
        { id: "7-4", name: "Get approval", completed: true },
      ],
      assignees: [{ ...assignees.anna, comments: 6 }],
      tags: ["Design", "Mobile"],
    },
  ],
};

// Board columns configuration
export const boardColumns: Column[] = [
  {
    id: "todo",
    title: "To Do",
    color: "bg-slate-400",
    tickets: tickets.todo,
  },
  {
    id: "in-progress",
    title: "In Progress",
    color: "bg-blue-500",
    tickets: tickets.inProgress,
  },
  {
    id: "review",
    title: "In Review",
    color: "bg-amber-500",
    tickets: tickets.review,
  },
  {
    id: "done",
    title: "Done",
    color: "bg-emerald-500",
    tickets: tickets.done,
  },
];

// Get all tickets as a flat array
export const allTickets = Object.values(tickets).flat();

// Get ticket by ID
export const getTicketById = (id: string): Ticket | undefined => {
  return allTickets.find((ticket) => ticket.id === id);
};

