import type { AnyThread, Comment, QNAThread, Thread, ThreadCategory, User } from "../types";

const THREADS_KEY = "forum_threads_v1";
const COMMENTS_KEY = "forum_comments_v1";

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function newId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

export function getThreads(): AnyThread[] {
  return read<AnyThread[]>(THREADS_KEY, []);
}

export function saveThreads(threads: AnyThread[]): void {
  write(THREADS_KEY, threads);
}

export function getThreadById(id: number): AnyThread | undefined {
  return getThreads().find(t => t.id === id);
}

export function addThread(input: {
  title: string;
  category: ThreadCategory;
  description: string;
  creator: User;
}): AnyThread {
  const now = new Date().toISOString();
  const id = newId();

  let thread: AnyThread;
  if (input.category === "QNA") {
    const qna: QNAThread = {
      id,
      title: input.title,
      category: "QNA",
      creationDate: now,
      description: input.description,
      creator: input.creator,
      isAnswered: false,
    };
    thread = qna;
  } else {
    const normal: Thread = {
      id,
      title: input.title,
      category: "THREAD",
      creationDate: now,
      description: input.description,
      creator: input.creator,
    };
    thread = normal;
  }

  const threads = getThreads();
  threads.unshift(thread); // newest first
  saveThreads(threads);
  return thread;
}
// Ensure all comments have a creationDate (for old saved data)
function getAllComments(): Comment[] {
  const comments = read<Comment[]>(COMMENTS_KEY, []);
  let changed = false;

  const migrated = comments.map((c) => {
    if (!("creationDate" in c) || !c.creationDate) {
      changed = true;
      return { ...c, creationDate: new Date(c.id).toISOString() }; // fallback from id
    }
    return c;
  });

  if (changed) {
    write(COMMENTS_KEY, migrated);
  }
  return migrated;
}

export function getCommentsByThread(threadId: number): Comment[] {
  return getAllComments().filter(c => c.thread === threadId);
}


export function addComment(input: { threadId: number; content: string; creator: User }): Comment {
  const comments = read<Comment[]>(COMMENTS_KEY, []);
  const comment: Comment = {
    id: newId(),
    thread: input.threadId,
    content: input.content,
    creator: input.creator,
    creationDate: new Date().toISOString(), // add here
  };
  comments.push(comment);
  write(COMMENTS_KEY, comments);
  return comment;
}

function replaceThread(updated: AnyThread): void {
  const threads = getThreads();
  const idx = threads.findIndex(t => t.id === updated.id);
  if (idx >= 0) {
    threads[idx] = updated;
    saveThreads(threads);
  }
}

/** Set accepted answer on a QNA thread (pass null to clear) */
export function setQnaAnswer(threadId: number, commentId: number | null): AnyThread | undefined {
  const thread = getThreadById(threadId);
  if (!thread || thread.category !== "QNA") return thread;

  const updated = {
    ...thread,
    isAnswered: commentId !== null,
    commentAnswerId: commentId ?? undefined,
  } as QNAThread;

  replaceThread(updated);
  return updated;
}
