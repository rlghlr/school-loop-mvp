"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AccentColor, FeedTab, Loop, Post, User, ChatSession, Message } from "@/lib/types";
import { seedPosts, seedUsers } from "@/lib/seed";
import { accentCycle } from "@/lib/data";

const STORAGE_KEY = "school-loop:v1";

type Persisted = {
  users: User[];
  posts: Post[];
  loops: Loop[];
  follows: Record<string, string[]>;
  currentUserId: string | null;
  chats?: ChatSession[];
};

type StoreValue = {
  // data
  users: User[];
  posts: Post[];
  loops: Loop[];
  currentUser: User | null;
  isFollowing: (userId: string) => boolean;
  hasPostedLoopToday: boolean;
  todaysOtherLoops: Loop[];
  chats: ChatSession[];

  // derived feed
  visiblePosts: Post[];

  // ui state
  nav: string;
  setNav: (n: string) => void;
  tab: FeedTab;
  setTab: (t: FeedTab) => void;
  topic: string;
  setTopic: (t: string) => void;
  search: string;
  setSearch: (s: string) => void;

  // modals
  loginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  composeOpen: boolean;
  openCompose: () => void;
  closeCompose: () => void;
  loopOpen: boolean;
  openLoop: () => void;
  closeLoop: () => void;

  // actions
  login: (name: string, handle: string) => void;
  logout: () => void;
  updateProfile: (input: { name: string; handle: string }) => {
    ok: boolean;
    error?: string;
  };
  verifyCurrentUser: (school?: { schoolName?: string; schoolCode?: string; schoolOffice?: string }) => void;
  addPost: (input: { body: string; topic: string; image?: string; mediaType?: "image" | "video" }) => void;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  toggleFollow: (userId: string) => void;
  addComment: (postId: string, body: string) => void;
  addLoop: (front: string, back: string) => void;

  // chat actions
  sendMessage: (sessionId: string, body: string) => void;
  startChat: (userId: string) => string;
};

const StoreContext = createContext<StoreValue | null>(null);

function isToday(ts: number) {
  const d = new Date(ts);
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

function todayLabel() {
  const n = new Date();
  return `${n.getMonth() + 1}월 ${n.getDate()}일`;
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

const seedChats = (meId: string): ChatSession[] => [
  {
    id: "chat_harin",
    participantId: "u_harin",
    messages: [
      { id: "m1", senderId: "u_harin", body: "오늘 체육대회 연습 때 고생했어! 🏃", createdAt: Date.now() - 3600_000 * 3 },
      { id: "m2", senderId: meId, body: "아냐 ㅋㅋㅋ 너 응원 덕에 뛴 거지!", createdAt: Date.now() - 3600_000 * 2.5 },
      { id: "m3", senderId: "u_harin", body: "이따 야자 끝나고 매점 갈래? 떡볶이 신메뉴 나왔대! 😋", createdAt: Date.now() - 3600_000 * 2 },
    ],
    lastUpdated: Date.now() - 3600_000 * 2,
  },
  {
    id: "chat_junseo",
    participantId: "u_junseo",
    messages: [
      { id: "m4", senderId: "u_junseo", body: "과학실 수행평가 PPT 대충 완성해봤는데 한번 봐바!", createdAt: Date.now() - 3600_000 * 6 },
      { id: "m5", senderId: meId, body: "오 굿굿! 집 가서 피드백 줄게", createdAt: Date.now() - 3600_000 * 5.5 },
      { id: "m6", senderId: "u_junseo", body: "웅 고마워 천천히 줘도 됨!!", createdAt: Date.now() - 3600_000 * 5 },
    ],
    lastUpdated: Date.now() - 3600_000 * 5,
  }
];

function loadInitial(): Persisted {
  const fresh: Persisted = {
    users: seedUsers,
    posts: seedPosts,
    loops: [],
    follows: {},
    currentUserId: null,
    chats: [],
  };
  if (typeof window === "undefined") return fresh;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      users: parsed.users ?? fresh.users,
      posts: parsed.posts ?? fresh.posts,
      loops: parsed.loops ?? fresh.loops,
      follows: parsed.follows ?? fresh.follows,
      currentUserId: parsed.currentUserId ?? null,
      chats: parsed.chats ?? [],
    };
  } catch {
    return fresh;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(seedUsers);
  const [posts, setPosts] = useState<Post[]>(seedPosts);
  const [loops, setLoops] = useState<Loop[]>([]);
  const [follows, setFollows] = useState<Record<string, string[]>>({});
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // ui
  const [nav, setNav] = useState("home");
  const [tab, setTab] = useState<FeedTab>("recommend");
  const [topic, setTopic] = useState("all");
  const [search, setSearch] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [loopOpen, setLoopOpen] = useState(false);

  // hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    const data = loadInitial();
    setUsers(data.users);
    setPosts(data.posts);
    setLoops(data.loops);
    setFollows(data.follows);
    setCurrentUserId(data.currentUserId);

    if (data.chats && data.chats.length > 0) {
      setChats(data.chats);
    } else if (data.currentUserId) {
      setChats(seedChats(data.currentUserId));
    } else {
      setChats([]);
    }

    setHydrated(true);
  }, []);

  // persist
  useEffect(() => {
    if (!hydrated) return;
    const payload: Persisted = { users, posts, loops, follows, currentUserId, chats };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage full (이미지 많음) — 무시 */
    }
  }, [hydrated, users, posts, loops, follows, currentUserId, chats]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const myFollows = currentUserId ? follows[currentUserId] ?? [] : [];

  const isFollowing = useCallback(
    (userId: string) => myFollows.includes(userId),
    [myFollows]
  );

  const requireLogin = useCallback(() => {
    setLoginOpen(true);
  }, []);

  const login = useCallback(
    (name: string, handle: string) => {
      const cleanHandle = handle.replace(/^@/, "").trim() || uid("user");
      const existing = users.find((u) => u.handle === cleanHandle);
      if (existing) {
        setCurrentUserId(existing.id);
        setChats((prev) => {
          if (prev.length > 0) return prev;
          return seedChats(existing.id);
        });
      } else {
        const accent: AccentColor =
          accentCycle[users.length % accentCycle.length];
        const newUser: User = {
          id: uid("u"),
          name: name.trim() || "학생",
          handle: cleanHandle,
          verified: false,
          accent,
        };
        setUsers((prev) => [...prev, newUser]);
        setCurrentUserId(newUser.id);
        setChats(seedChats(newUser.id));
      }
      setLoginOpen(false);
    },
    [users]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setChats([]);
  }, []);

  const updateProfile = useCallback(
    ({ name, handle }: { name: string; handle: string }) => {
      if (!currentUserId) {
        requireLogin();
        return { ok: false, error: "로그인이 필요합니다." };
      }

      const cleanName = name.trim();
      const cleanHandle = handle.replace(/^@/, "").trim();

      if (!cleanName) {
        return { ok: false, error: "이름을 입력해주세요." };
      }
      if (!cleanHandle) {
        return { ok: false, error: "핸들을 입력해주세요." };
      }
      if (!/^[a-zA-Z0-9._]+$/.test(cleanHandle)) {
        return {
          ok: false,
          error: "핸들은 영문, 숫자, 마침표, 밑줄만 사용할 수 있습니다.",
        };
      }
      if (
        users.some(
          (u) => u.id !== currentUserId && u.handle.toLowerCase() === cleanHandle.toLowerCase()
        )
      ) {
        return { ok: false, error: "이미 사용 중인 핸들입니다." };
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUserId
            ? { ...u, name: cleanName, handle: cleanHandle }
            : u
        )
      );
      setPosts((prev) =>
        prev.map((post) =>
          post.authorId === currentUserId
            ? {
                ...post,
                authorName: cleanName,
                handle: cleanHandle,
              }
            : post
        )
      );

      return { ok: true };
    },
    [currentUserId, requireLogin, users]
  );

  const verifyCurrentUser = useCallback(
    (school?: { schoolName?: string; schoolCode?: string; schoolOffice?: string }) => {
      if (!currentUserId) return requireLogin();
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUserId
            ? {
                ...u,
                verified: true,
                ...(school?.schoolName ? { schoolName: school.schoolName } : {}),
                ...(school?.schoolCode ? { schoolCode: school.schoolCode } : {}),
                ...(school?.schoolOffice ? { schoolOffice: school.schoolOffice } : {}),
              }
            : u
        )
      );
    },
    [currentUserId, requireLogin]
  );

  const addPost = useCallback(
    ({ body, topic: t, image, mediaType }: { body: string; topic: string; image?: string; mediaType?: "image" | "video" }) => {
      if (!currentUser) return requireLogin();
      const post: Post = {
        id: uid("p"),
        authorId: currentUser.id,
        authorName: currentUser.name,
        handle: currentUser.handle,
        verified: currentUser.verified,
        date: todayLabel(),
        topic: t,
        body: body.trim(),
        image,
        mediaType,
        likedBy: [],
        savedBy: [],
        comments: [],
        createdAt: Date.now(),
        accent: currentUser.accent,
      };
      setPosts((prev) => [post, ...prev]);
      setComposeOpen(false);
    },
    [currentUser, requireLogin]
  );

  const toggleLike = useCallback(
    (postId: string) => {
      if (!currentUserId) return requireLogin();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                likedBy: p.likedBy.includes(currentUserId)
                  ? p.likedBy.filter((id) => id !== currentUserId)
                  : [...p.likedBy, currentUserId],
              }
            : p
        )
      );
    },
    [currentUserId, requireLogin]
  );

  const toggleSave = useCallback(
    (postId: string) => {
      if (!currentUserId) return requireLogin();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                savedBy: p.savedBy.includes(currentUserId)
                  ? p.savedBy.filter((id) => id !== currentUserId)
                  : [...p.savedBy, currentUserId],
              }
            : p
        )
      );
    },
    [currentUserId, requireLogin]
  );

  const toggleFollow = useCallback(
    (userId: string) => {
      if (!currentUserId) return requireLogin();
      if (userId === currentUserId) return;
      setFollows((prev) => {
        const mine = prev[currentUserId] ?? [];
        const next = mine.includes(userId)
          ? mine.filter((id) => id !== userId)
          : [...mine, userId];
        return { ...prev, [currentUserId]: next };
      });
    },
    [currentUserId, requireLogin]
  );

  const addComment = useCallback(
    (postId: string, body: string) => {
      if (!currentUser) return requireLogin();
      const text = body.trim();
      if (!text) return;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: uid("c"),
                    authorId: currentUser.id,
                    authorName: currentUser.name,
                    body: text,
                    createdAt: Date.now(),
                  },
                ],
              }
            : p
        )
      );
    },
    [currentUser, requireLogin]
  );

  const addLoop = useCallback(
    (front: string, back: string) => {
      if (!currentUser) return requireLogin();
      const loop: Loop = {
        id: uid("l"),
        authorId: currentUser.id,
        authorName: currentUser.name,
        handle: currentUser.handle,
        front,
        back,
        createdAt: Date.now(),
      };
      setLoops((prev) => [loop, ...prev]);
      setLoopOpen(false);
    },
    [currentUser, requireLogin]
  );

  const sendMessage = useCallback(
    (sessionId: string, body: string) => {
      if (!currentUserId || !currentUser) return;
      const text = body.trim();
      if (!text) return;

      const newMessage: Message = {
        id: uid("msg"),
        senderId: currentUserId,
        body: text,
        createdAt: Date.now(),
      };

      setChats((prev) => {
        const updated = prev.map((session) => {
          if (session.id === sessionId) {
            return {
              ...session,
              messages: [...session.messages, newMessage],
              lastUpdated: Date.now(),
            };
          }
          return session;
        });

        // Trigger simulated reply from participant after 1.5 seconds
        const session = prev.find((s) => s.id === sessionId);
        if (session) {
          const opponent = users.find((u) => u.id === session.participantId);
          const opponentName = opponent?.name || "친구";

          setTimeout(() => {
            const replies: Record<string, string[]> = {
              "김하린": [
                "대박 ㅋㅋㅋ 웅웅 이따 매점 가자!",
                "야 진짜 웃겨 ㅋㅋㅋㅋㅋ 오늘 야자 쨀거임?",
                "이따 급식실에서 1등으로 줄서야대 🏃",
                "헐 진쨔? 나두 데려가!",
                "마자마자 ㅋㅋㅋ 이따 보쟈!"
              ],
              "이준서": [
                "웅 확인했어! 피드백 줘서 고마워",
                "이따 방과후 수업 같이 듣는거 맞지?",
                "학원 끝나고 숙제하는 중이야 ㅠㅠㅠ",
                "내일 과학 수행평가 화이팅하장!",
                "체육대회 때 뛰는 사진 잘나왔더랔ㅋㅋ"
              ],
              "박서윤": [
                "동아리 보컬 지원해줘서 진짜 고마워! 🎸",
                "이따 동아리실에서 악기 조율하고 있을게!",
                "와 부럽당 나도 놀고싶어",
                "노래방 가자고? 헐 콜!!! 🎤",
                "오늘 밴드 연습시간 5시반이야!"
              ],
            };

            const opponentReplies = replies[opponentName] || [
              "오 그렇구낭! 화이팅해!!",
              "응응! 이따 학교에서 봐~",
              "수행평가 제출했어?",
              "그래그래 ㅋㅋㅋ",
              "담에 떡볶이 머그러가자"
            ];

            const randomReply = opponentReplies[Math.floor(Math.random() * opponentReplies.length)];

            setChats((currentChats) =>
              currentChats.map((c) => {
                if (c.id === sessionId) {
                  return {
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: uid("msg"),
                        senderId: session.participantId,
                        body: randomReply,
                        createdAt: Date.now(),
                      },
                    ],
                    lastUpdated: Date.now(),
                  };
                }
                return c;
              })
            );
          }, 1500);
        }

        return updated;
      });
    },
    [currentUserId, currentUser, users]
  );

  const startChat = useCallback(
    (userId: string) => {
      const existing = chats.find((c) => c.participantId === userId);
      if (existing) return existing.id;

      const newId = `chat_${userId}`;
      const newSession: ChatSession = {
        id: newId,
        participantId: userId,
        messages: [],
        lastUpdated: Date.now(),
      };
      setChats((prev) => [newSession, ...prev]);
      return newId;
    },
    [chats]
  );

  const hasPostedLoopToday = useMemo(
    () =>
      !!currentUserId &&
      loops.some((l) => l.authorId === currentUserId && isToday(l.createdAt)),
    [loops, currentUserId]
  );

  const todaysOtherLoops = useMemo(
    () =>
      loops.filter(
        (l) => isToday(l.createdAt) && l.authorId !== currentUserId
      ),
    [loops, currentUserId]
  );

  const visiblePosts = useMemo(() => {
    let list = [...posts].sort((a, b) => b.createdAt - a.createdAt);

    if (tab === "following") {
      list = list.filter((p) => myFollows.includes(p.authorId));
    } else if (tab === "school") {
      list = list.filter((p) => p.verified);
    }

    if (topic !== "all") {
      list = list.filter((p) => p.topic === topic);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.body.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.handle.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q)
      );
    }
    return list;
  }, [posts, tab, topic, search, myFollows]);

  const value: StoreValue = {
    users,
    posts,
    loops,
    currentUser,
    isFollowing,
    hasPostedLoopToday,
    todaysOtherLoops,
    chats,
    visiblePosts,
    nav,
    setNav,
    tab,
    setTab,
    topic,
    setTopic,
    search,
    setSearch,
    loginOpen,
    openLogin: () => setLoginOpen(true),
    closeLogin: () => setLoginOpen(false),
    composeOpen,
    openCompose: () => (currentUser ? setComposeOpen(true) : requireLogin()),
    closeCompose: () => setComposeOpen(false),
    loopOpen,
    openLoop: () => (currentUser ? setLoopOpen(true) : requireLogin()),
    closeLoop: () => setLoopOpen(false),
    login,
    logout,
    updateProfile,
    verifyCurrentUser,
    addPost,
    toggleLike,
    toggleSave,
    toggleFollow,
    addComment,
    addLoop,
    sendMessage,
    startChat,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>");
  return ctx;
}
