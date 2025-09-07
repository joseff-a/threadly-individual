export type ThreadCategory = "THREAD" | "QNA";

export type User = {
  userName: string;
  password: string;
};

export type Thread = {
  id: number;
  title: string;
  category: ThreadCategory;
  creationDate: string; // ISO string
  description: string;
  creator: User;
};

export type QNAThread = Thread & {
  category: "QNA"; // discriminated union
  isAnswered: boolean;
  commentAnswerId?: number;
};

export type AnyThread = Thread | QNAThread;

export type Comment = {
  id: number;
  thread: number; // thread id
  content: string;
  creator: User;
  creationDate: string; // ISO string
};

export const isQnaThread = (t: AnyThread): t is QNAThread => t.category === "QNA";

// A simple hard-coded user to avoid auth for this assignment
export const CURRENT_USER: User = { userName: "student", password: "" };
