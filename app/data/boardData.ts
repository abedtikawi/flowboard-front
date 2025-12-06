import { Column, Ticket, Epic } from "../components/Board";

// Sample assignees data
export const assignees = {
  john: { id: "1", initials: "JD", name: "John Doe", color: "purple" as const, comments: 5 },
  anna: { id: "2", initials: "AK", name: "Anna Kim", color: "blue" as const, comments: 3 },
  mike: { id: "3", initials: "MR", name: "Mike Ross", color: "emerald" as const, comments: 2 },
};

// Epics data
export const epics: Record<string, Epic> = {
  "epic-1": { id: "epic-1", title: "Design System", color: "bg-purple-500" },
  "epic-2": { id: "epic-2", title: "Authentication", color: "bg-blue-500" },
  "epic-3": { id: "epic-3", title: "Dashboard", color: "bg-emerald-500" },
  "epic-4": { id: "epic-4", title: "API Development", color: "bg-amber-500" },
  "epic-5": { id: "epic-5", title: "Mobile App", color: "bg-rose-500" },
};

// Get epic by ID
export const getEpicById = (id: string): Epic | undefined => {
  return epics[id];
};

// All epics as array
export const allEpics = Object.values(epics);

// ============================================
// SUBTICKETS (tickets with parentId)
// ============================================

// Subtickets for ticket-1: Research competitor analysis
const subTickets1 = [
  {
    id: "ticket-1-1",
    title: "Identify competitors",
    description: "Research and list the top 5 competitors in the market",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 2 }],
    parentId: "ticket-1",
  },
  {
    id: "ticket-1-2",
    title: "Analyze features",
    description: "Create a detailed feature comparison for each competitor",
    priority: "medium" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 1 }],
    parentId: "ticket-1",
  },
  {
    id: "ticket-1-3",
    title: "Create comparison matrix",
    description: "Build a visual comparison matrix of all features",
    priority: "medium" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 0 }],
    parentId: "ticket-1",
  },
  {
    id: "ticket-1-4",
    title: "Write report",
    description: "Compile findings into a comprehensive report",
    priority: "high" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 0 }],
    parentId: "ticket-1",
  },
];

// Subtickets for ticket-2: Update design system docs
const subTickets2 = [
  {
    id: "ticket-2-1",
    title: "Review current docs",
    description: "Audit existing documentation for accuracy",
    priority: "low" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.mike, comments: 1 }],
    parentId: "ticket-2",
  },
  {
    id: "ticket-2-2",
    title: "Update components",
    description: "Update documentation for all changed components",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.mike, comments: 1 }],
    parentId: "ticket-2",
  },
  {
    id: "ticket-2-3",
    title: "Add new examples",
    description: "Create code examples for new components",
    priority: "medium" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.mike, comments: 0 }],
    parentId: "ticket-2",
  },
  {
    id: "ticket-2-4",
    title: "Publish changes",
    description: "Deploy updated documentation to production",
    priority: "low" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.mike, comments: 0 }],
    parentId: "ticket-2",
  },
];

// Subtickets for ticket-3: Implement auth flow
const subTickets3 = [
  {
    id: "ticket-3-1",
    title: "Setup OAuth providers",
    description: "Configure Google and GitHub OAuth applications",
    priority: "urgent" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 3 }],
    parentId: "ticket-3",
  },
  {
    id: "ticket-3-2",
    title: "Implement login flow",
    description: "Create the login UI and authentication logic",
    priority: "urgent" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 2 }],
    parentId: "ticket-3",
  },
  {
    id: "ticket-3-3",
    title: "Add session management",
    description: "Implement JWT token handling and session storage",
    priority: "high" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 2 }],
    parentId: "ticket-3",
  },
  {
    id: "ticket-3-4",
    title: "Test and debug",
    description: "Write tests and fix any authentication bugs",
    priority: "high" as const,
    status: "In Progress",
    progress: 50,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-3",
  },
];

// Subtickets for ticket-4: Design dashboard layout
const subTickets4 = [
  {
    id: "ticket-4-1",
    title: "Create wireframes",
    description: "Sketch initial wireframes for dashboard layout",
    priority: "high" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 5 }],
    parentId: "ticket-4",
  },
  {
    id: "ticket-4-2",
    title: "Design mockups",
    description: "Create high-fidelity mockups in Figma",
    priority: "high" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 4 }],
    parentId: "ticket-4",
  },
  {
    id: "ticket-4-3",
    title: "Get feedback",
    description: "Present designs to stakeholders and gather feedback",
    priority: "medium" as const,
    status: "In Progress",
    progress: 30,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 2 }, { ...assignees.mike, comments: 1 }],
    parentId: "ticket-4",
  },
  {
    id: "ticket-4-4",
    title: "Finalize design",
    description: "Incorporate feedback and prepare final designs",
    priority: "high" as const,
    status: "To Do",
    progress: 0,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 0 }],
    parentId: "ticket-4",
  },
];

// Subtickets for ticket-5: API optimization
const subTickets5 = [
  {
    id: "ticket-5-1",
    title: "Profile performance",
    description: "Run performance profiling on API endpoints",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 2 }],
    parentId: "ticket-5",
  },
  {
    id: "ticket-5-2",
    title: "Identify bottlenecks",
    description: "Analyze profiling results and identify slow queries",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-5",
  },
  {
    id: "ticket-5-3",
    title: "Implement caching",
    description: "Add Redis caching for frequently accessed data",
    priority: "high" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-5",
  },
  {
    id: "ticket-5-4",
    title: "Measure improvements",
    description: "Benchmark and document performance improvements",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-5",
  },
];

// Subtickets for ticket-6: Setup project repository
const subTickets6 = [
  {
    id: "ticket-6-1",
    title: "Create repo",
    description: "Initialize GitHub repository with README",
    priority: "low" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-6",
  },
  {
    id: "ticket-6-2",
    title: "Setup CI/CD",
    description: "Configure GitHub Actions for automated testing",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 1 }],
    parentId: "ticket-6",
  },
  {
    id: "ticket-6-3",
    title: "Add team members",
    description: "Invite team members and set permissions",
    priority: "low" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 0 }],
    parentId: "ticket-6",
  },
  {
    id: "ticket-6-4",
    title: "Configure branch rules",
    description: "Set up branch protection and merge requirements",
    priority: "low" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.john, comments: 0 }],
    parentId: "ticket-6",
  },
];

// Subtickets for ticket-7: Mobile app wireframes
const subTickets7 = [
  {
    id: "ticket-7-1",
    title: "Research patterns",
    description: "Study mobile UI patterns and best practices",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 2 }],
    parentId: "ticket-7",
  },
  {
    id: "ticket-7-2",
    title: "Sketch ideas",
    description: "Create rough sketches for mobile screens",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 2 }],
    parentId: "ticket-7",
  },
  {
    id: "ticket-7-3",
    title: "Create wireframes",
    description: "Build detailed wireframes for all screens",
    priority: "high" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 1 }],
    parentId: "ticket-7",
  },
  {
    id: "ticket-7-4",
    title: "Get approval",
    description: "Present wireframes and get stakeholder sign-off",
    priority: "medium" as const,
    status: "Done",
    progress: 100,
    checklist: [],
    assignees: [{ ...assignees.anna, comments: 1 }],
    parentId: "ticket-7",
  },
];

// ============================================
// PARENT TICKETS (with subTicketIds)
// ============================================

// Helper to create checklist from subtickets
const createChecklist = (subTickets: Ticket[]) => 
  subTickets.map(t => ({ 
    id: t.id, 
    name: t.title, 
    completed: t.status === "Done" 
  }));

// Helper to calculate progress from subtickets
const calculateProgress = (subTickets: Ticket[]) => {
  const completed = subTickets.filter(t => t.status === "Done").length;
  return Math.round((completed / subTickets.length) * 100);
};

// Parent tickets with references to their subtickets
const parentTickets: Record<string, Ticket> = {
  "ticket-1": {
    id: "ticket-1",
    title: "Research competitor analysis",
    description: "Analyze top 5 competitors and create a comparison report",
    priority: "high",
    status: "To Do",
    progress: calculateProgress(subTickets1),
    checklist: createChecklist(subTickets1),
    assignees: [
      { ...assignees.john, comments: 5 },
      { ...assignees.anna, comments: 3 },
    ],
    tags: ["Research", "Strategy"],
    dueDate: "Dec 15",
    subTicketIds: subTickets1.map(t => t.id),
    epicId: "epic-4", // API Development
  },
  "ticket-2": {
    id: "ticket-2",
    title: "Update design system docs",
    description: "Update the design system documentation with new components",
    priority: "medium",
    status: "To Do",
    progress: calculateProgress(subTickets2),
    epicId: "epic-1", // Design System
    checklist: createChecklist(subTickets2),
    assignees: [{ ...assignees.mike, comments: 2 }],
    tags: ["Documentation"],
    subTicketIds: subTickets2.map(t => t.id),
  },
  "ticket-3": {
    id: "ticket-3",
    title: "Implement auth flow",
    description: "Add OAuth2 login with Google and GitHub providers",
    priority: "urgent",
    status: "In Progress",
    progress: calculateProgress(subTickets3),
    checklist: createChecklist(subTickets3),
    assignees: [{ ...assignees.john, comments: 8 }],
    tags: ["Development", "Backend"],
    dueDate: "Dec 10",
    subTicketIds: subTickets3.map(t => t.id),
    epicId: "epic-2", // Authentication
  },
  "ticket-4": {
    id: "ticket-4",
    title: "Design dashboard layout",
    description: "Create new dashboard layout with improved UX",
    priority: "high",
    status: "In Progress",
    progress: calculateProgress(subTickets4),
    checklist: createChecklist(subTickets4),
    assignees: [
      { ...assignees.anna, comments: 12 },
      { ...assignees.mike, comments: 4 },
    ],
    tags: ["Design", "UI/UX"],
    subTicketIds: subTickets4.map(t => t.id),
    epicId: "epic-3", // Dashboard
  },
  "ticket-5": {
    id: "ticket-5",
    title: "API optimization",
    description: "Reduce response time for /api/users endpoint",
    priority: "medium",
    status: "In Review",
    progress: calculateProgress(subTickets5),
    checklist: createChecklist(subTickets5),
    assignees: [{ ...assignees.john, comments: 5 }],
    tags: ["Backend", "Performance"],
    dueDate: "Dec 8",
    subTicketIds: subTickets5.map(t => t.id),
    epicId: "epic-4", // API Development
  },
  "ticket-6": {
    id: "ticket-6",
    title: "Setup project repository",
    description: "Initialize the project repository with proper structure",
    priority: "low",
    status: "Done",
    progress: calculateProgress(subTickets6),
    checklist: createChecklist(subTickets6),
    assignees: [{ ...assignees.john, comments: 2 }],
    subTicketIds: subTickets6.map(t => t.id),
    // No epic - standalone task
  },
  "ticket-7": {
    id: "ticket-7",
    title: "Mobile app wireframes",
    description: "Create wireframes for the mobile application",
    priority: "medium",
    status: "Done",
    progress: calculateProgress(subTickets7),
    checklist: createChecklist(subTickets7),
    assignees: [{ ...assignees.anna, comments: 6 }],
    tags: ["Design", "Mobile"],
    subTicketIds: subTickets7.map(t => t.id),
    epicId: "epic-5", // Mobile App
  },
};

// ============================================
// ALL TICKETS (flat array including subtickets)
// ============================================

export const allTicketsMap: Record<string, Ticket> = {
  ...parentTickets,
  // Subtickets
  ...Object.fromEntries(subTickets1.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets2.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets3.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets4.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets5.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets6.map(t => [t.id, t])),
  ...Object.fromEntries(subTickets7.map(t => [t.id, t])),
};

// ============================================
// BOARD COLUMNS (includes both parent tickets AND subtasks)
// ============================================

// Get all subtask tickets
const allSubTickets = [
  ...subTickets1,
  ...subTickets2,
  ...subTickets3,
  ...subTickets4,
  ...subTickets5,
  ...subTickets6,
  ...subTickets7,
];

// Organize all tickets (parents + subtasks) by status
const getTicketsByStatus = (status: string): Ticket[] => {
  const parentTicketArray = Object.values(parentTickets).filter(t => t.status === status);
  const subTicketArray = allSubTickets.filter(t => t.status === status);
  return [...parentTicketArray, ...subTicketArray];
};

// Board columns configuration (includes subtasks in their respective columns)
export const boardColumns: Column[] = [
  {
    id: "todo",
    title: "To Do",
    color: "bg-slate-400",
    tickets: getTicketsByStatus("To Do"),
  },
  {
    id: "in-progress",
    title: "In Progress",
    color: "bg-blue-500",
    tickets: getTicketsByStatus("In Progress"),
  },
  {
    id: "review",
    title: "In Review",
    color: "bg-amber-500",
    tickets: getTicketsByStatus("In Review"),
  },
  {
    id: "done",
    title: "Done",
    color: "bg-emerald-500",
    tickets: getTicketsByStatus("Done"),
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

// Get all tickets as a flat array
export const allTickets = Object.values(allTicketsMap);

// Get ticket by ID
export const getTicketById = (id: string): Ticket | undefined => {
  return allTicketsMap[id];
};

// Get parent ticket for a subticket
export const getParentTicket = (ticketId: string): Ticket | undefined => {
  const ticket = allTicketsMap[ticketId];
  if (ticket?.parentId) {
    return allTicketsMap[ticket.parentId];
  }
  return undefined;
};

// Get all subtickets for a parent ticket
export const getSubTickets = (parentId: string): Ticket[] => {
  const parent = allTicketsMap[parentId];
  if (parent?.subTicketIds) {
    return parent.subTicketIds.map(id => allTicketsMap[id]).filter(Boolean);
  }
  return [];
};

// Check if a ticket is a subticket
export const isSubTicket = (ticketId: string): boolean => {
  return !!allTicketsMap[ticketId]?.parentId;
};

// Check if a ticket has subtickets
export const hasSubTickets = (ticketId: string): boolean => {
  const ticket = allTicketsMap[ticketId];
  return !!ticket?.subTicketIds && ticket.subTicketIds.length > 0;
};
