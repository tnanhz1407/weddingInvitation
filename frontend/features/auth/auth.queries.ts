"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { health, createDemoSession } from "./auth.api";
export const useHealthQuery = () =>
  useQuery({
    queryKey: ["public", "health"],
    queryFn: ({ signal }) => health(signal),
    staleTime: 60000,
  });
export const useDemoLoginMutation = () =>
  useMutation({ mutationFn: createDemoSession, gcTime: 0 });
