"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { listSubjects, type SearchSubject } from "@/lib/api/subjects";
import { invalidateArticles } from "@/lib/api/articles";

type SubjectState = {
  subjects: SearchSubject[];
  subjectId: string;
  selectSubject: (id: string) => void;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
};

const Subjects = createContext<SubjectState | null>(null);

export function SubjectProvider({ children }: { children: ReactNode }) {
  const [subjects, setSubjects] = useState<SearchSubject[]>([]);
  const [selection, selectSubject] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const sequence = ++request.current;
    try {
      const rows = await listSubjects();
      if (sequence !== request.current) {
        return;
      }
      invalidateArticles();
      setSubjects(rows);
      setError("");
    } catch {
      if (sequence === request.current) {
        setError("Não foi possível carregar os assuntos.");
      }
    } finally {
      if (sequence === request.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => {
      window.clearTimeout(timer);
      request.current += 1;
    };
  }, [refresh]);

  const subjectId = selection || subjects[0]?.id || "";
  return (
    <Subjects.Provider
      value={{ subjects, subjectId, selectSubject, loading, error, refresh }}
    >
      {children}
    </Subjects.Provider>
  );
}

export function useSubjects() {
  const context = useContext(Subjects);
  if (!context) {
    throw new Error("Subject provider is missing.");
  }
  return context;
}
