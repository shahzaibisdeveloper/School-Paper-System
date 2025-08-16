import { useState, useEffect } from "react";
import { useAuth } from "./use-auth";

interface ConvexResponse<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

export function useConvexQuery<T>(
  functionName: string,
  args?: any
): ConvexResponse<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setData(null);
      setError("Authentication required");
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Mock Convex query - replace with actual Convex integration
        const response = await fetch(`/api/${functionName}`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [functionName, args, user]);

  return { data, error, isLoading };
}

export function useConvexMutation<T>(functionName: string) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const mutate = async (args?: any): Promise<T | null> => {
    if (!user) {
      setError("Authentication required");
      return null;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Mock Convex mutation - replace with actual Convex integration
      const response = await fetch(`/api/${functionName}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(args || {}),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}
