import type {
  AnyThread,
  Comment,
  QNAThread,
  Thread,
  ThreadCategory,
  ThreadTag,
  User,
  Advertisement,
  AdvertisementClickthrough,
} from "../types";

const THREADS_KEY = "forum_threads_v1";
const COMMENTS_KEY = "forum_comments_v1";
const ADCLICKS_KEY = "forum_ad_clicks_v1";

// ---------- helpers ----------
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

// ---------- threads ----------
const LEGACY_THREAD_KEYS = ["threads", "forum_threads", "forum_threads_v0"];

function importLegacyThreadsIfAny(): AnyThread[] | null {
  for (const k of LEGACY_THREAD_KEYS) {
    const legacy = read<AnyThread[] | null>(k, null as any);
    if (Array.isArray(legacy) && legacy.length > 0) {
      const migrated = legacy.map((t: any) => ({
        ...t,
        locked: typeof t.locked === "boolean" ? t.locked : false,
        lockedBy: t.lockedBy ?? undefined,
        lockedAt: t.lockedAt ?? undefined,
      }));
      write(THREADS_KEY, migrated);
      return migrated;
    }
  }
  return null;
}

export function getThreads(): AnyThread[] {
  let list = read<AnyThread[]>(THREADS_KEY, []);

  if (!Array.isArray(list) || list.length === 0) {
    const imported = importLegacyThreadsIfAny();
    if (imported) list = imported;
  }

  let changed = false;
  const migrated = list.map((t: any) => {
    let out: any = { ...t };
    let changedItem = false;

    if (typeof out.locked === "undefined") {
      out.locked = false;
      out.lockedBy = undefined;
      out.lockedAt = undefined;
      changedItem = true;
    }
    if (!Array.isArray(out.tags)) {
      out.tags = [];
      changedItem = true;
    }

    if (changedItem) changed = true;
    return out as AnyThread;
  });

  if (changed) write(THREADS_KEY, migrated);
  return migrated;
}

export function saveThreads(threads: AnyThread[]): void {
  write(THREADS_KEY, threads);
}

export function getThreadById(id: number): AnyThread | undefined {
  return getThreads().find((t) => t.id === id);
}

export function addThread(input: {
  title: string;
  category: ThreadCategory;
  description: string;
  creator: User;
  tags?: ThreadTag[];
  adLink?: string;
}): AnyThread {
  const now = new Date().toISOString();
  const id = newId();
  const tags = input.tags ?? [];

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
      locked: false,
      lockedBy: undefined,
      lockedAt: undefined,
      tags,
    };
    thread = qna;
  } else if (input.category === "THREAD") {
    const normal: Thread = {
      id,
      title: input.title,
      category: "THREAD",
      creationDate: now,
      description: input.description,
      creator: input.creator,
      locked: false,
      lockedBy: undefined,
      lockedAt: undefined,
      tags,
    };
    thread = normal;
  } else {
    const ad: Advertisement = {
      id,
      title: input.title,
      category: "AD",
      creationDate: now,
      description: input.description,
      creator: input.creator,
      locked: false,
      lockedBy: undefined,
      lockedAt: undefined,
      tags,
      link: input.adLink ?? "https://example.com",
    };
    thread = ad;
  }

  const threads = getThreads();
  threads.unshift(thread);
  saveThreads(threads);
  return thread;
}

/** Lock and unlock threads */
export function toggleThreadLock(
  threadId: number,
  lock: boolean,
  by?: User
): AnyThread | undefined {
  const threads = getThreads();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx < 0) return undefined;

  const now = new Date().toISOString();
  const updated: AnyThread = {
    ...threads[idx],
    locked: lock,
    lockedBy: lock ? by : undefined,
    lockedAt: lock ? now : undefined,
  };

  threads[idx] = updated;
  saveThreads(threads);
  return updated;
}

/** Internal: replace a single thread in storage by id */
function replaceThread(updated: AnyThread): void {
  const threads = getThreads();
  const idx = threads.findIndex((t) => t.id === updated.id);
  if (idx >= 0) {
    threads[idx] = updated;
    saveThreads(threads);
  }
}

/** Delete a thread by id. Also deletes its comments. */
export function deleteThread(threadId: number): void {
  const threads = getThreads().filter((t) => t.id !== threadId);
  saveThreads(threads);

  const all = read<Comment[]>(COMMENTS_KEY, []);
  const remaining = all.filter((c) => c.thread !== threadId);
  write(COMMENTS_KEY, remaining);
}

/** accepted answer for a QNA thread */
export function setQnaAnswer(
  threadId: number,
  commentId: number | null
): AnyThread | undefined {
  const thread = getThreadById(threadId);
  if (!thread || thread.category !== "QNA") return thread;
  if (thread.locked) return thread; // blocked while locked

  const updated = {
    ...thread,
    isAnswered: commentId !== null,
    commentAnswerId: commentId ?? undefined,
  } as QNAThread;

  replaceThread(updated);
  return updated;
}

// ---------- comments ----------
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
  return getAllComments().filter((c) => c.thread === threadId);
}

export function addComment(input: {
  threadId: number;
  content: string;
  creator: User;
}): Comment {
  const thread = getThreadById(input.threadId);
  if (!thread) throw new Error("Thread not found");
  if (thread.locked) throw new Error("Thread is locked");
  if (thread.category === "AD") {
    throw new Error("Advertisements cannot be commented on");
  }

  const comments = read<Comment[]>(COMMENTS_KEY, []);
  const comment: Comment = {
    id: newId(),
    thread: input.threadId,
    content: input.content,
    creator: input.creator,
    creationDate: new Date().toISOString(),
  };
  comments.push(comment);
  write(COMMENTS_KEY, comments);
  return comment;
}

// ---------- ads: click-through tracking ----------
type AdClick = AdvertisementClickthrough;

function readAdClicks(): AdClick[] {
  return read<AdClick[]>(ADCLICKS_KEY, []);
}
function saveAdClicks(list: AdClick[]): void {
  write(ADCLICKS_KEY, list);
}

/** Record an ad click */
export function recordAdClick(adId: number): void {
  const clicks = readAdClicks();
  const me = getCurrentUser();
  clicks.push({
    advertisement: adId,
    user: me ? me.id : undefined,
  });
  saveAdClicks(clicks);
}

// ---------- users and authorization ----------
const USERS_KEY = "forum_users_v1";
const CURRENT_USER_KEY = "forum_current_user_v1";

export function getUsers(): User[] {
  return read<User[]>(USERS_KEY, []);
}

export function getUserById(id: number): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getUserByName(userName: string): User | undefined {
  return getUsers().find(
    (u) => u.userName.toLowerCase() === userName.toLowerCase()
  );
}

export function addUser(input: {
  userName: string;
  password: string;
  isModerator: boolean;
}): User {
  const users = getUsers();

  // to prevent duplicates
  if (
    users.some((u) => u.userName.toLowerCase() === input.userName.toLowerCase())
  ) {
    throw new Error("Username already exists");
  }

  const newUser: User = {
    id: newId(),
    userName: input.userName,
    password: input.password,
    isModerator: input.isModerator,
  };

  users.push(newUser);
  write(USERS_KEY, users);
  return newUser;
}

export function getCurrentUser(): User | null {
  return read<User | null>(CURRENT_USER_KEY, null);
}

export function setCurrentUser(user: User): void {
  write<User>(CURRENT_USER_KEY, user);
}

export function logoutUser(): void {
  localStorage.removeItem(CURRENT_USER_KEY);
}

/** Simple login: returns the user if credentials match, otherwise null */
export function login(userName: string, password: string): User | null {
  const user = getUserByName(userName);
  if (!user) return null;
  if (user.password !== password) return null;
  setCurrentUser(user);
  return user;
}
