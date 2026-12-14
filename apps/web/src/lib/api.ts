const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...options?.headers },
      ...options,
    });
  } catch (err) {
    throw new Error(
      `Cannot connect to API server (${API_URL}). Ensure the backend is running (npm run dev:api).`
    );
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }
  return res.json();
}

export interface CommunityAuthor {
  id: string;
  username: string | null;
  name: string | null;
  imageUrl: string | null;
}

export interface CommunityPost {
  id: string;
  authorId?: string;
  author: CommunityAuthor;
  title: string | null;
  content: string;
  symbol: string | null;
  category: string | null;
  sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
  hashtags: string[];
  imageUrl: string | null;
  createdAt: string;
  updatedAt?: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isSaved: boolean;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  postId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  author: CommunityAuthor;
  replies?: CommunityComment[];
}

export interface CommunityProfile extends CommunityAuthor {
  bio: string | null;
  followersCount: number;
  followingCount: number;
  postCount: number;
  isFollowing: boolean;
  posts: CommunityPost[];
}

export interface CommunityNotification {
  id: string;
  type: "POST_LIKE" | "POST_COMMENT" | "COMMENT_REPLY" | "NEW_FOLLOWER";
  readAt: string | null;
  createdAt: string;
  actor: CommunityAuthor | null;
  post: { id: string; title: string | null; content: string } | null;
  comment: { id: string; content: string } | null;
}

export interface CommunityModerationReport {
  id: string;
  targetType: "POST" | "COMMENT";
  targetId: string;
  reason: string;
  details: string | null;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  createdAt: string;
  reporter: Pick<CommunityAuthor, "id" | "username" | "name">;
  moderatorNote: string | null;
  target:
    | {
        id: string;
        title?: string | null;
        content: string;
        postId?: string;
        author: Pick<CommunityAuthor, "id" | "username" | "name">;
      }
    | null;
}

async function communityRequest<T>(
  token: string,
  path: string,
  options?: RequestInit,
): Promise<T> {
  return request<T>(path, {
    ...options,
    headers: { ...options?.headers, Authorization: `Bearer ${token}` },
  });
}

export const api = {
  // Instruments
  instruments: {
    list: (params?: Record<string, string>) => {
      const q = params ? "?" + new URLSearchParams(params).toString() : "";
      return request(`/instruments${q}`);
    },
    search: (q: string) => request(`/instruments/search?q=${encodeURIComponent(q)}`),
    get: (id: string) => request(`/instruments/${id}`),
  },

  // Categories
  categories: {
    list: () => request("/categories"),
    get: (slug: string) => request(`/categories/${slug}`),
  },

  // Market data
  marketData: {
    quote: (instrumentId: string) => request(`/market-data/${instrumentId}/quote`),
    candles: (instrumentId: string, params?: Record<string, string>) => {
      const q = params ? "?" + new URLSearchParams(params).toString() : "";
      return request(`/market-data/${instrumentId}/candles${q}`);
    },
    indices: () => request("/market-data/overview/indices"),
  },

  community: {
    me: (token: string) =>
      communityRequest<CommunityAuthor & { bio: string | null }>(token, "/auth/me"),
    overview: (token: string) => communityRequest<{
      trendingStocks: Array<{ symbol: string; discussions: number }>;
      popularHashtags: Array<{ hashtag: string; posts: number }>;
      topContributors: Array<CommunityAuthor & { posts: number }>;
      suggestedUsers: CommunityAuthor[];
      highlights: CommunityPost[];
    }>(token, "/community/overview"),
    feed: (
      token: string,
      params: Record<string, string> = {},
    ) => {
      const q = new URLSearchParams(params).toString();
      return communityRequest<{ items: CommunityPost[]; page: number; hasMore: boolean }>(
        token,
        `/community/posts${q ? `?${q}` : ""}`,
      );
    },
    post: (token: string, id: string) =>
      communityRequest<CommunityPost>(token, `/community/posts/${encodeURIComponent(id)}`),
    myPosts: (token: string, page = 1) =>
      communityRequest<{ items: CommunityPost[]; page: number; hasMore: boolean }>(
        token,
        `/community/posts/mine?page=${page}`,
      ),
    savedPosts: (token: string, page = 1) =>
      communityRequest<{ items: CommunityPost[]; page: number; hasMore: boolean }>(
        token,
        `/community/posts/saved?page=${page}`,
      ),
    createPost: (token: string, data: Record<string, unknown>) =>
      communityRequest<CommunityPost>(token, "/community/posts", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updatePost: (token: string, id: string, data: Record<string, unknown>) =>
      communityRequest<CommunityPost>(token, `/community/posts/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    deletePost: (token: string, id: string) =>
      communityRequest<{ deleted: boolean }>(token, `/community/posts/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    uploadImage: async (token: string, file: File) => {
      const formData = new FormData();
      formData.set("image", file);
      const response = await fetch(`${API_URL}/community/uploads`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Image upload failed." }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }
      return response.json() as Promise<{ imageUrl: string }>;
    },
    mediaUrl: (path: string) => `${API_ORIGIN}${path}`,
    like: (token: string, id: string) =>
      communityRequest<{ liked: boolean; likeCount: number }>(
        token,
        `/community/posts/${encodeURIComponent(id)}/like`,
        { method: "POST" },
      ),
    unlike: (token: string, id: string) =>
      communityRequest<{ liked: boolean; likeCount: number }>(
        token,
        `/community/posts/${encodeURIComponent(id)}/like`,
        { method: "DELETE" },
      ),
    save: (token: string, id: string) =>
      communityRequest<{ saved: boolean }>(
        token,
        `/community/posts/${encodeURIComponent(id)}/save`,
        { method: "POST" },
      ),
    unsave: (token: string, id: string) =>
      communityRequest<{ saved: boolean }>(
        token,
        `/community/posts/${encodeURIComponent(id)}/save`,
        { method: "DELETE" },
      ),
    comments: (token: string, id: string) =>
      communityRequest<CommunityComment[]>(
        token,
        `/community/posts/${encodeURIComponent(id)}/comments`,
      ),
    createComment: (token: string, id: string, content: string, parentId?: string) =>
      communityRequest<CommunityComment>(
        token,
        `/community/posts/${encodeURIComponent(id)}/comments`,
        {
          method: "POST",
          body: JSON.stringify({ content, parentId }),
        },
      ),
    updateComment: (token: string, id: string, content: string) =>
      communityRequest<CommunityComment>(token, `/community/comments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ content }),
      }),
    deleteComment: (token: string, id: string) =>
      communityRequest<{ deleted: boolean }>(
        token,
        `/community/comments/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      ),
    follow: (token: string, id: string) =>
      communityRequest<{ following: boolean }>(
        token,
        `/community/users/${encodeURIComponent(id)}/follow`,
        { method: "POST" },
      ),
    unfollow: (token: string, id: string) =>
      communityRequest<{ following: boolean }>(
        token,
        `/community/users/${encodeURIComponent(id)}/follow`,
        { method: "DELETE" },
      ),
    reportPost: (token: string, id: string, reason: string, details?: string) =>
      communityRequest(token, `/community/posts/${encodeURIComponent(id)}/report`, {
        method: "POST",
        body: JSON.stringify({ reason, details }),
      }),
    reportComment: (token: string, id: string, reason: string, details?: string) =>
      communityRequest(token, `/community/comments/${encodeURIComponent(id)}/report`, {
        method: "POST",
        body: JSON.stringify({ reason, details }),
      }),
    profile: (token: string, id: string) =>
      communityRequest<CommunityProfile>(token, `/community/profiles/${encodeURIComponent(id)}`),
    updateProfile: (token: string, data: { username?: string; bio?: string }) =>
      communityRequest<CommunityAuthor & { bio: string | null }>(token, "/community/profile", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    notifications: (token: string, page = 1) =>
      communityRequest<{ items: CommunityNotification[]; unreadCount: number; page: number }>(
        token,
        `/community/notifications?page=${page}`,
      ),
    markAllRead: (token: string) =>
      communityRequest<{ updated: number }>(token, "/community/notifications/read", {
        method: "PATCH",
      }),
    markRead: (token: string, id: string) =>
      communityRequest<{ updated: number }>(
        token,
        `/community/notifications/${encodeURIComponent(id)}/read`,
        { method: "PATCH" },
      ),
    moderationActivity: (token: string) =>
      communityRequest<{ posts: number; comments: number; openReports: number; suspendedUsers: number }>(
        token,
        "/community/admin/activity",
      ),
    moderationPosts: (token: string, page = 1) =>
      communityRequest<{ items: CommunityPost[]; page: number }>(
        token,
        `/community/admin/posts?page=${page}`,
      ),
    moderationReports: (token: string, page = 1) =>
      communityRequest<{ items: CommunityModerationReport[]; openCount: number; page: number }>(
        token,
        `/community/admin/reports?page=${page}`,
      ),
    moderateDeletePost: (token: string, id: string) =>
      communityRequest<{ deleted: boolean }>(
        token,
        `/community/admin/posts/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      ),
    moderateDeleteComment: (token: string, id: string) =>
      communityRequest<{ deleted: boolean }>(
        token,
        `/community/admin/comments/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      ),
    reviewReport: (token: string, id: string, status: "REVIEWED" | "DISMISSED", moderatorNote?: string) =>
      communityRequest<{
        id: string;
        targetType: "POST" | "COMMENT";
        targetId: string;
        status: "REVIEWED" | "DISMISSED";
        moderatorNote: string | null;
        reviewedAt: string | null;
      }>(
        token,
        `/community/admin/reports/${encodeURIComponent(id)}`,
        { method: "PATCH", body: JSON.stringify({ status, moderatorNote }) },
      ),
    suspendUser: (token: string, id: string, suspended: boolean, reason?: string) =>
      communityRequest<{ id: string; isSuspended: boolean }>(
        token,
        `/community/admin/users/${encodeURIComponent(id)}/suspension`,
        { method: "PATCH", body: JSON.stringify({ suspended, reason }) },
      ),
  },

  // Watchlists
  watchlists: {
    list: (userId: string) => request(`/watchlists?userId=${userId}`),
    create: (data: { userId: string; name: string }) =>
      request("/watchlists", { method: "POST", body: JSON.stringify(data) }),
    addInstrument: (watchlistId: string, instrumentId: string) =>
      request(`/watchlists/${watchlistId}/instruments`, {
        method: "POST",
        body: JSON.stringify({ instrumentId }),
      }),
    removeInstrument: (watchlistId: string, instrumentId: string) =>
      request(`/watchlists/${watchlistId}/instruments/${instrumentId}`, { method: "DELETE" }),
  },

  // Alerts
  alerts: {
    list: (userId: string) => request(`/alerts?userId=${userId}`),
    create: (data: any) => request("/alerts", { method: "POST", body: JSON.stringify(data) }),
    cancel: (id: string) => request(`/alerts/${id}`, { method: "DELETE" }),
  },

  // Admin
  admin: {
    overview: () => request("/admin/overview"),
    providers: {
      list: () => request("/admin/providers"),
      create: (data: any) => request("/admin/providers", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: any) =>
        request(`/admin/providers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      test: (id: string) => request(`/admin/providers/${id}/test`, { method: "POST" }),
      activate: (id: string) => request(`/admin/providers/${id}/activate`, { method: "POST" }),
      deactivate: (id: string) => request(`/admin/providers/${id}/deactivate`, { method: "POST" }),
    },
    instruments: {
      list: (params?: Record<string, string>) => {
        const q = params ? "?" + new URLSearchParams(params).toString() : "";
        return request(`/admin/instruments${q}`);
      },
      create: (data: any) => request("/admin/instruments", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: any) =>
        request(`/admin/instruments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      activate: (id: string) => request(`/admin/instruments/${id}/activate`, { method: "POST" }),
      block: (id: string) => request(`/admin/instruments/${id}/block`, { method: "POST" }),
      archive: (id: string) => request(`/admin/instruments/${id}/archive`, { method: "POST" }),
    },
    categories: {
      list: () => request("/admin/categories"),
      create: (data: any) => request("/admin/categories", { method: "POST", body: JSON.stringify(data) }),
      update: (id: string, data: any) =>
        request(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
      assignInstruments: (id: string, instrumentIds: string[]) =>
        request(`/admin/categories/${id}/instruments`, {
          method: "POST",
          body: JSON.stringify({ instrumentIds }),
        }),
    },
    users: {
      list: () => request("/users"),
    },
  },
};
