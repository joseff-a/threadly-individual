export type ThreadCategory = "THREAD" | "QNA" | "AD";


export type User = {
  id: number;
  userName: string;
  password: string;
  isModerator: boolean;
};


export type ThreadTag = {
  id: number;
  name: string;
};


export type Thread = {
  id: number;
  title: string;
  category: ThreadCategory;
  creationDate: string; 
  description: string;
  creator: User;

  // Locking feature
  locked: boolean;             
  lockedBy?: User;             
  lockedAt?: string;

  // Thread tags
  tags: ThreadTag[];
};


export type QNAThread = Thread & {
  category: "QNA"; 
  isAnswered: boolean;
  commentAnswerId?: number;
};

// Ad
export type Advertisement = Thread & {
  category: "AD"; 
  link: string;
};

// Ad clicks
export type AdvertisementClickthrough = {
  advertisement: number; 
  user?: number;
}; 

export type AnyThread = Thread | QNAThread | Advertisement;

// Comments
export type Comment = {
  id: number;
  thread: number; 
  content: string;
  creator: User;
  creationDate: string;
};

export const isQnaThread = (t: AnyThread): t is QNAThread => t.category === "QNA";

