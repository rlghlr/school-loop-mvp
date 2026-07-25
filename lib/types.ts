export type AccentColor = "peach" | "lavender" | "mint" | "lime";

export type User = {
  id: string;
  name: string;
  handle: string;
  verified: boolean;
  accent: AccentColor;
  schoolName?: string;
  schoolCode?: string; // NEIS 표준학교코드
  schoolOffice?: string; // 시도교육청명
};

export type Comment = {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: number;
};

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  handle: string;
  verified: boolean;
  date: string;
  topic: string;
  body: string;
  image?: string; // data URL
  mediaType?: "image" | "video";
  likedBy: string[];
  savedBy: string[];
  comments: Comment[];
  createdAt: number;
  accent: AccentColor;
};

export type Loop = {
  id: string;
  authorId: string;
  authorName: string;
  handle: string;
  front: string; // data URL (셀피)
  back: string; // data URL (풍경)
  createdAt: number;
};

export type Message = {
  id: string;
  senderId: string;
  body: string;
  createdAt: number;
};

export type ChatSession = {
  id: string;
  participantId: string; // ID of the other user in DM
  messages: Message[];
  lastUpdated: number;
};

export type FeedTab = "recommend" | "following" | "school";
