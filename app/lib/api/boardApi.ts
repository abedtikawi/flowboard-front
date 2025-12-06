import { Column, Ticket } from "../../components/Board";
import { boardColumns as initialBoardColumns } from "../../data/boardData";

// In-memory store (in a real app, this would be API calls)
let columnsCache: Column[] = [...initialBoardColumns];

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// API Functions
export const boardApi = {
  // Get all columns
  getColumns: async (): Promise<Column[]> => {
    await delay(100);
    return JSON.parse(JSON.stringify(columnsCache)); // Deep clone
  },

  // Get a single ticket by ID
  getTicket: async (ticketId: string): Promise<Ticket | null> => {
    await delay(50);
    for (const col of columnsCache) {
      const ticket = col.tickets.find((t) => t.id === ticketId);
      if (ticket) {
        return JSON.parse(JSON.stringify(ticket)); // Deep clone
      }
    }
    return null;
  },

  // Update ticket status (moves ticket between columns)
  updateTicketStatus: async (
    ticketId: string,
    newStatus: string
  ): Promise<Column[]> => {
    await delay(150);
    
    // Find ticket and its current column
    let ticketToMove: Ticket | undefined;
    let sourceColumnId: string | undefined;

    for (const col of columnsCache) {
      const ticket = col.tickets.find((t) => t.id === ticketId);
      if (ticket) {
        ticketToMove = { ...ticket, status: newStatus };
        sourceColumnId = col.id;
        break;
      }
    }

    if (!ticketToMove || !sourceColumnId) {
      throw new Error(`Ticket ${ticketId} not found`);
    }

    // Find target column
    const targetColumn = columnsCache.find((col) => col.title === newStatus);
    if (!targetColumn) {
      throw new Error(`Column with status ${newStatus} not found`);
    }

    // Update columns
    const newColumns = columnsCache.map((col) => {
      if (col.id === sourceColumnId) {
        return { ...col, tickets: col.tickets.filter((t) => t.id !== ticketId) };
      }
      if (col.id === targetColumn.id) {
        return { ...col, tickets: [...col.tickets, ticketToMove!] };
      }
      return col;
    });

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update ticket priority
  updateTicketPriority: async (
    ticketId: string,
    newPriority: "low" | "medium" | "high" | "urgent"
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, priority: newPriority } : ticket
      ),
    }));

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update ticket description
  updateTicketDescription: async (
    ticketId: string,
    description: string
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, description } : ticket
      ),
    }));

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update ticket title
  updateTicketTitle: async (
    ticketId: string,
    title: string
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, title } : ticket
      ),
    }));

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update subtask status (moves subtask between columns and updates parent)
  updateSubtaskStatus: async (
    subtaskId: string,
    newStatus: string
  ): Promise<Column[]> => {
    await delay(150);

    // Find the subtask ticket
    let subtaskTicket: Ticket | undefined;
    let sourceColumnId: string | undefined;

    for (const col of columnsCache) {
      const ticket = col.tickets.find((t) => t.id === subtaskId);
      if (ticket) {
        subtaskTicket = { ...ticket, status: newStatus };
        sourceColumnId = col.id;
        break;
      }
    }

    if (!subtaskTicket || !sourceColumnId) {
      throw new Error(`Subtask ${subtaskId} not found`);
    }

    // Find target column
    const targetColumn = columnsCache.find((col) => col.title === newStatus);
    if (!targetColumn) {
      throw new Error(`Column with status ${newStatus} not found`);
    }

    const isCompleted = newStatus === "Done";
    let newColumns: Column[];

    // If same column, just update status
    if (sourceColumnId === targetColumn.id) {
      newColumns = columnsCache.map((col) => ({
        ...col,
        tickets: col.tickets.map((t) =>
          t.id === subtaskId ? subtaskTicket! : t
        ),
      }));
    } else {
      // Move subtask to new column
      newColumns = columnsCache.map((col) => {
        if (col.id === sourceColumnId) {
          return { ...col, tickets: col.tickets.filter((t) => t.id !== subtaskId) };
        }
        if (col.id === targetColumn.id) {
          return { ...col, tickets: [...col.tickets, subtaskTicket!] };
        }
        return col;
      });
    }

    // Update parent ticket's checklist completed state
    const finalColumns = newColumns.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) => {
        // Check if this ticket is a parent of the subtask
        if (ticket.subTicketIds?.includes(subtaskId)) {
          const newChecklist = ticket.checklist.map((item) =>
            item.id === subtaskId ? { ...item, completed: isCompleted } : item
          );
          const completedCount = newChecklist.filter((item) => item.completed)
            .length;
          const progress =
            newChecklist.length > 0
              ? Math.round((completedCount / newChecklist.length) * 100)
              : 0;
          return { ...ticket, checklist: newChecklist, progress };
        }
        return ticket;
      }),
    }));

    columnsCache = finalColumns;
    return JSON.parse(JSON.stringify(finalColumns)); // Deep clone
  },

  // Update subtask priority
  updateSubtaskPriority: async (
    subtaskId: string,
    newPriority: "low" | "medium" | "high" | "urgent"
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === subtaskId ? { ...ticket, priority: newPriority } : ticket
      ),
    }));

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update subtask description
  updateSubtaskDescription: async (
    subtaskId: string,
    description: string
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === subtaskId ? { ...ticket, description } : ticket
      ),
    }));

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Update subtask title
  updateSubtaskTitle: async (
    subtaskId: string,
    title: string
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) =>
        ticket.id === subtaskId ? { ...ticket, title } : ticket
      ),
    }));

    // Also update parent ticket's checklist item name if it exists
    const finalColumns = newColumns.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) => {
        if (ticket.subTicketIds?.includes(subtaskId)) {
          const newChecklist = ticket.checklist.map((item) =>
            item.id === subtaskId ? { ...item, name: title } : item
          );
          return { ...ticket, checklist: newChecklist };
        }
        return ticket;
      }),
    }));

    columnsCache = finalColumns;
    return JSON.parse(JSON.stringify(finalColumns)); // Deep clone
  },

  // Create a new ticket
  createTicket: async (ticket: Ticket, subTickets: Ticket[]): Promise<Column[]> => {
    await delay(200);

    const newColumns = [...columnsCache];

    // Add parent ticket to "To Do" column
    const todoColumnIndex = newColumns.findIndex((col) => col.title === "To Do");
    if (todoColumnIndex !== -1) {
      newColumns[todoColumnIndex] = {
        ...newColumns[todoColumnIndex],
        tickets: [...newColumns[todoColumnIndex].tickets, ticket],
      };
    }

    // Add each subtask to its respective column based on status
    subTickets.forEach((subTicket) => {
      const columnIndex = newColumns.findIndex(
        (col) => col.title === subTicket.status
      );
      if (columnIndex !== -1) {
        newColumns[columnIndex] = {
          ...newColumns[columnIndex],
          tickets: [...newColumns[columnIndex].tickets, subTicket],
        };
      }
    });

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Add a subtask to an existing parent ticket
  addSubtask: async (
    parentTicketId: string,
    subtask: Ticket
  ): Promise<Column[]> => {
    await delay(200);

    const newColumns = columnsCache.map((col) => ({
      ...col,
      tickets: col.tickets.map((ticket) => {
        if (ticket.id === parentTicketId) {
          // Add subtask ID to parent's subTicketIds
          const newSubTicketIds = [
            ...(ticket.subTicketIds || []),
            subtask.id,
          ];
          // Add subtask to parent's checklist
          const newChecklist = [
            ...ticket.checklist,
            {
              id: subtask.id,
              name: subtask.title,
              completed: subtask.status === "Done",
            },
          ];
          // Recalculate progress
          const completedCount = newChecklist.filter((item) => item.completed)
            .length;
          const progress =
            newChecklist.length > 0
              ? Math.round((completedCount / newChecklist.length) * 100)
              : 0;

          return {
            ...ticket,
            subTicketIds: newSubTicketIds,
            checklist: newChecklist,
            progress,
          };
        }
        return ticket;
      }),
    }));

    // Add subtask to its status column
    const targetColumnIndex = newColumns.findIndex(
      (col) => col.title === subtask.status
    );
    if (targetColumnIndex !== -1) {
      newColumns[targetColumnIndex] = {
        ...newColumns[targetColumnIndex],
        tickets: [...newColumns[targetColumnIndex].tickets, subtask],
      };
    }

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },

  // Reorder tickets within a column
  reorderTickets: async (
    columnId: string,
    ticketIds: string[]
  ): Promise<Column[]> => {
    await delay(100);

    const newColumns = columnsCache.map((col) => {
      if (col.id === columnId) {
        const orderedTickets = ticketIds
          .map((id) => col.tickets.find((t) => t.id === id))
          .filter((t): t is Ticket => t !== undefined);
        return { ...col, tickets: orderedTickets };
      }
      return col;
    });

    columnsCache = newColumns;
    return JSON.parse(JSON.stringify(newColumns)); // Deep clone
  },
};

