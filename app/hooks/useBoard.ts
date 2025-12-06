import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { boardApi } from "../lib/api/boardApi";
import { Column, Ticket } from "../components/Board";

// Query keys
export const boardKeys = {
  all: ["board"] as const,
  columns: () => [...boardKeys.all, "columns"] as const,
  ticket: (id: string) => [...boardKeys.all, "ticket", id] as const,
};

// Hook to get all columns
export function useColumns() {
  return useQuery({
    queryKey: boardKeys.columns(),
    queryFn: () => boardApi.getColumns(),
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh enough
    refetchOnMount: false, // Don't refetch on mount if data exists
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    // Keep in cache for a reasonable time
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook to get a single ticket
export function useTicket(ticketId: string | null) {
  return useQuery({
    queryKey: boardKeys.ticket(ticketId || ""),
    queryFn: () => (ticketId ? boardApi.getTicket(ticketId) : null),
    enabled: !!ticketId,
  });
}

// Hook to update ticket status
export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ticketId, newStatus }: { ticketId: string; newStatus: string }) =>
      boardApi.updateTicketStatus(ticketId, newStatus),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to update ticket priority
export function useUpdateTicketPriority() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      newPriority,
    }: {
      ticketId: string;
      newPriority: "low" | "medium" | "high" | "urgent";
    }) => boardApi.updateTicketPriority(ticketId, newPriority),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to update ticket description
export function useUpdateTicketDescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      description,
    }: {
      ticketId: string;
      description: string;
    }) => boardApi.updateTicketDescription(ticketId, description),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to update ticket title
export function useUpdateTicketTitle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      title,
    }: {
      ticketId: string;
      title: string;
    }) => boardApi.updateTicketTitle(ticketId, title),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to update subtask status
export function useUpdateSubtaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      newStatus,
    }: {
      subtaskId: string;
      newStatus: string;
    }) => boardApi.updateSubtaskStatus(subtaskId, newStatus),
    onSuccess: (newColumns) => {
      // Update cache immediately - this triggers all components to re-render
      // setQueryData is synchronous and updates the cache, causing all subscribers to re-render
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
    onError: (error) => {
      console.error("Failed to update subtask status:", error);
    },
  });
}

// Hook to update subtask priority
export function useUpdateSubtaskPriority() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      newPriority,
    }: {
      subtaskId: string;
      newPriority: "low" | "medium" | "high" | "urgent";
    }) => boardApi.updateSubtaskPriority(subtaskId, newPriority),
    onSuccess: (newColumns) => {
      // Update cache immediately - this triggers all components to re-render
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
    onError: (error) => {
      console.error("Failed to update subtask priority:", error);
    },
  });
}

// Hook to update subtask description
export function useUpdateSubtaskDescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      description,
    }: {
      subtaskId: string;
      description: string;
    }) => boardApi.updateSubtaskDescription(subtaskId, description),
    onSuccess: (newColumns) => {
      // Update cache immediately - this triggers all components to re-render
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
    onError: (error) => {
      console.error("Failed to update subtask description:", error);
    },
  });
}

// Hook to update subtask title
export function useUpdateSubtaskTitle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      title,
    }: {
      subtaskId: string;
      title: string;
    }) => boardApi.updateSubtaskTitle(subtaskId, title),
    onSuccess: (newColumns) => {
      // Update cache immediately - this triggers all components to re-render
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
    onError: (error) => {
      console.error("Failed to update subtask title:", error);
    },
  });
}

// Hook to create a new ticket
export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticket,
      subTickets,
    }: {
      ticket: Ticket;
      subTickets: Ticket[];
    }) => boardApi.createTicket(ticket, subTickets),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to add a subtask to an existing parent
export function useAddSubtask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      parentTicketId,
      subtask,
    }: {
      parentTicketId: string;
      subtask: Ticket;
    }) => boardApi.addSubtask(parentTicketId, subtask),
    onSuccess: (newColumns) => {
      // Update the columns cache immediately - this is the source of truth
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

// Hook to reorder tickets within a column
export function useReorderTickets() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      columnId,
      ticketIds,
    }: {
      columnId: string;
      ticketIds: string[];
    }) => boardApi.reorderTickets(columnId, ticketIds),
    onSuccess: (newColumns) => {
      queryClient.setQueryData(boardKeys.columns(), newColumns);
    },
  });
}

