import {
  Home,
  Camera,
  Users,
  Compass,
  Bell,
  Flame,
  Utensils,
  Music,
  Book,
  Question,
  Hash,
  MessageSquare,
} from "@/components/icons";
import type { AccentColor } from "@/lib/types";

export type NavId = "home" | "loop" | "school" | "explore" | "alerts" | "messages";

export type NavItem = {
  id: NavId;
  label: string;
  icon: typeof Home;
  href: string;
};

export const navItems: NavItem[] = [
  { id: "home", href: "/", label: "홈", icon: Home },
  { id: "loop", href: "/#loop-now", label: "Loop Now", icon: Camera },
  { id: "school", href: "/school-space", label: "학교 공간", icon: Users },
  { id: "explore", href: "/explore", label: "주제 탐색", icon: Compass },
  { id: "alerts", href: "/notifications", label: "알림", icon: Bell },
  { id: "messages", href: "/messages", label: "메시지", icon: MessageSquare },
];

export type Topic = {
  id: string;
  label: string;
  icon: typeof Home;
};

/** chips shown above the feed — id "all" == 전체 */
export const topicChips: Topic[] = [
  { id: "all", label: "전체", icon: Hash },
  { id: "학교밈", label: "학교밈", icon: Flame },
  { id: "급식", label: "급식", icon: Utensils },
  { id: "동아리", label: "동아리", icon: Music },
  { id: "공부·시험", label: "공부·시험", icon: Book },
  { id: "질문", label: "질문", icon: Question },
];

/** 글쓰기에서 고를 수 있는 주제(전체 제외) */
export const composableTopics = topicChips.filter((t) => t.id !== "all");

/** right-rail topic board (전체 제외) */
export const boardTopics = composableTopics;

export const accentClass: Record<AccentColor, string> = {
  peach: "bg-peach text-[#c2603f]",
  lavender: "bg-lavender text-purple",
  mint: "bg-mint text-[#2f7d5b]",
  lime: "bg-lime text-navy",
};

export const accentCycle: AccentColor[] = ["peach", "lavender", "mint", "lime"];
