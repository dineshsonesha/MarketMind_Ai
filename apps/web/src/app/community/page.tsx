"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  BookmarkCheck,
  ChartNoAxesColumnIncreasing,
  Hash,
  ImagePlus,
  LoaderCircle,
  MessageCircle,
  Newspaper,
  Pencil,
  Plus,
  Send,
  TrendingUp,
  UsersRound,
  X,
} from "lucide-react";
import { SignInButton, useAuth, useUser } from "@clerk/nextjs";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar, CommunityPostCard } from "@/components/community/community-post-card";
import { Button } from "@/components/ui/button";
import {
  api,
  type CommunityAuthor,
  type CommunityNotification,
  type CommunityPost,
} from "@/lib/api";

type CommunityView = "home" | "mine" | "following" | "saved" | "trending" | "popular";

const viewLabels: Record<CommunityView, string> = {
  home: "Community Home",
  mine: "My Posts",
  following: "Following",
  saved: "Saved Posts",
  trending: "Trending Discussions",
  popular: "Most Popular",
};

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== "pk_test_replace_me" &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("replace_me"),
);

export default function CommunityPage() {
  return (
    <AppShell>
      {clerkConfigured ? <SignedInCommunity /> : <ClerkSetupNotice />}
    </AppShell>
  );
}

function ClerkSetupNotice() {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-[#34383d] bg-[#1c1f22] p-6 sm:p-9">
      <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-[#e9b957]/[0.07] blur-3xl" />
      <div className="flex max-w-2xl items-start gap-4">
        <div className="rounded-xl border border-[#e9b957]/25 bg-[#e9b957]/10 p-3 text-[#e9b957]">
          <UsersRound className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e9b957]">MarketMind Community</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-[#f5f5f5] sm:text-4xl">A better place for market conversations.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#a7adb4]">
            Clerk sign-in is not configured for this app yet. Add the web publishable key and API secret to enable secure community access.
          </p>
        </div>
      </div>
      <div className="mt-8 rounded-xl border border-[#34383d] bg-[#151719]/70 p-4 text-sm text-[#c8cdd2]">
        <span className="font-semibold text-[#f5f5f5]">Setup required</span>
        <span className="ml-2">Community actions stay unavailable until authentication is configured.</span>
      </div>
    </section>
  );
}

function CommunityWelcome() {
  const features = [
    {
      icon: TrendingUp,
      title: "Ticker-led discussions",
      description: "Find analysis and viewpoints connected to the symbols you follow.",
    },
    {
      icon: MessageCircle,
      title: "Useful conversation",
      description: "Ask questions, add context, and reply in focused discussion threads.",
    },
    {
      icon: BookmarkCheck,
      title: "Your own research trail",
      description: "Save posts and follow contributors to keep valuable ideas close.",
    },
  ];

  return (
    <div className="space-y-5">
      <section className="relative isolate overflow-hidden rounded-2xl border border-[#34383d] bg-[#1c1f22]">
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-80 w-80 rounded-full bg-[#e9b957]/[0.09] blur-3xl" />
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:p-11">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e9b957]/25 bg-[#e9b957]/[0.08] px-3 py-1.5 text-[11px] font-semibold text-[#e9b957]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#28b77a]" />
              The MarketMind investor community
            </div>
            <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight text-[#f5f5f5] sm:text-5xl">
              Think clearly.
              <br />
              <span className="text-[#e9b957]">Discuss the market.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#a7adb4] sm:text-base">
              A focused space to share stock research, compare perspectives, and learn from other investors—organized around the conversations that matter to you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <SignInButton mode="modal">
                <Button className="h-11 px-5 text-sm font-bold">
                  Enter the community <UsersRound className="ml-2 h-4 w-4" />
                </Button>
              </SignInButton>
              <p className="text-xs text-[#818a93]">Sign in with your existing MarketMind account</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#34383d] bg-[#151719]/80 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-[#292d31] p-2.5 text-[#e9b957]"><ChartNoAxesColumnIncreasing className="h-5 w-5" /></div>
              <span className="rounded-full border border-[#34383d] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#818a93]">Member-powered</span>
            </div>
            <h2 className="mt-5 text-lg font-bold text-[#f5f5f5]">Built for better decisions</h2>
            <p className="mt-2 text-sm leading-6 text-[#a7adb4]">
              Explore bullish, bearish, and neutral viewpoints, with discussions tied to the stocks and topics members choose.
            </p>
            <div className="mt-5 space-y-3 border-t border-[#34383d] pt-4">
              {["No fabricated prices or headlines", "Follow people and topics", "Save discussions for later"].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs text-[#c8cdd2]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#28b77a]/10 text-[#28b77a]">✓</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {features.map(({ icon: Icon, title, description }, index) => (
          <article key={title} className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e9b957]/20 bg-[#e9b957]/[0.08] text-[#e9b957]">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6b7280]">0{index + 1}</span>
            </div>
            <h2 className="mt-4 text-sm font-bold text-[#f5f5f5]">{title}</h2>
            <p className="mt-1.5 text-xs leading-5 text-[#a7adb4]">{description}</p>
          </article>
        ))}
      </section>
      <p className="px-1 text-[11px] leading-5 text-[#6b7280]">
        Community posts reflect their authors’ opinions and are not investment advice. Verify information independently.
      </p>
    </div>
  );
}

function SignedInCommunity() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const [currentUser, setCurrentUser] = useState<(CommunityAuthor & { bio: string | null }) | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [view, setView] = useState<CommunityView>("trending");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [overview, setOverview] = useState<Awaited<ReturnType<typeof api.community.overview>> | null>(null);
  const [notifications, setNotifications] = useState<CommunityNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [symbolInput, setSymbolInput] = useState("");
  const [symbolFilter, setSymbolFilter] = useState("");
  const [hashtagFilter, setHashtagFilter] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [symbol, setSymbol] = useState("");
  const [category, setCategory] = useState("");
  const [sentiment, setSentiment] = useState<"BULLISH" | "BEARISH" | "NEUTRAL">("NEUTRAL");
  const [hashtags, setHashtags] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imagePreviewUrl = useRef<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setPage(1);
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    void (async () => {
      try {
        const sessionToken = await getToken();
        if (!sessionToken) throw new Error("Your sign-in session has expired. Sign in again.");
        const [me, communityOverview, notificationResult] = await Promise.all([
          api.community.me(sessionToken),
          api.community.overview(sessionToken),
          api.community.notifications(sessionToken),
        ]);
        if (!active) return;
        setToken(sessionToken);
        setCurrentUser(me);
        setUsername(me.username ?? "");
        setBio(me.bio ?? "");
        setOverview(communityOverview);
        setNotifications(notificationResult.items);
        setUnreadCount(notificationResult.unreadCount);

        const searchParams = new URLSearchParams(window.location.search);
        const sharedPostId = searchParams.get("post");
        const routeSymbol = searchParams.get("symbol")?.toUpperCase();
        const params: Record<string, string> = {
          page: String(page),
          sort: view === "home" ? "latest" : view === "following" ? "following" : view === "popular" ? "popular" : "trending",
        };
        if (symbolFilter || routeSymbol) params.symbol = symbolFilter || routeSymbol!;
        if (hashtagFilter) params.hashtag = hashtagFilter;
        const feed = sharedPostId
          ? { items: [await api.community.post(sessionToken, sharedPostId)], page: 1, hasMore: false }
          : view === "mine"
          ? await api.community.myPosts(sessionToken, page)
          : view === "saved"
            ? await api.community.savedPosts(sessionToken, page)
            : await api.community.feed(sessionToken, params);
        if (!active) return;
        setPosts((existing) => {
          if (page === 1) return feed.items;
          const existingIds = new Set(existing.map((post) => post.id));
          return [...existing, ...feed.items.filter((post) => !existingIds.has(post.id))];
        });
        setHasMore(feed.hasMore);
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load the community.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken, hashtagFilter, isLoaded, isSignedIn, page, refreshKey, symbolFilter, view]);

  useEffect(() => () => {
    if (imagePreviewUrl.current) URL.revokeObjectURL(imagePreviewUrl.current);
  }, []);

  useEffect(() => {
    if (!isCreateModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCreateModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCreateModalOpen]);

  const setPostImage = (file: File | null) => {
    if (imagePreviewUrl.current) URL.revokeObjectURL(imagePreviewUrl.current);
    imagePreviewUrl.current = file ? URL.createObjectURL(file) : null;
    setImage(file);
    setImagePreview(imagePreviewUrl.current);
  };

  const greetingName = useMemo(
    () => currentUser?.name || clerkUser?.firstName || currentUser?.username || "investor",
    [clerkUser?.firstName, currentUser],
  );

  if (!isLoaded) {
    return <LoadingState />;
  }
  if (!isSignedIn) {
    return <CommunityWelcome />;
  }

  const selectView = (nextView: CommunityView) => {
    setPage(1);
    setView(nextView);
  };

  const applySymbolFilter = (value: string) => {
    setLoading(true);
    setError(null);
    window.history.replaceState(null, "", "/community");
    const normalized = value.trim().toUpperCase();
    if (!normalized) {
      setSymbolFilter("");
      setHashtagFilter("");
    } else if (normalized.startsWith("#")) {
      setHashtagFilter(normalized.slice(1).toLowerCase());
      setSymbolFilter("");
    } else {
      setSymbolFilter(normalized.replace(/^\$/, ""));
      setHashtagFilter("");
    }
    setPage(1);
    setView("home");
  };

  const createPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !content.trim()) return;
    setPosting(true);
    setError(null);
    setNotice(null);
    try {
      let imageUrl: string | undefined;
      if (image) imageUrl = (await api.community.uploadImage(token, image)).imageUrl;
      await api.community.createPost(token, {
        title: title.trim() || undefined,
        content: content.trim(),
        symbol: symbol.trim().toUpperCase() || undefined,
        category: category.trim() || undefined,
        sentiment,
        hashtags: hashtags.split(/[,\s]+/).map((tag) => tag.replace(/^#/, "")).filter(Boolean),
        imageUrl,
      });
      setTitle("");
      setContent("");
      setSymbol("");
      setCategory("");
      setSentiment("NEUTRAL");
      setHashtags("");
      setPostImage(null);
      setIsCreateModalOpen(false);
      setNotice("Your post is live.");
      setPage(1);
      setView("home");
      reload();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Your post could not be published.");
    } finally {
      setPosting(false);
    }
  };

  const saveProfile = async () => {
    if (!token) return;
    setProfileBusy(true);
    setError(null);
    try {
      const updated = await api.community.updateProfile(token, {
        username: username.trim() || undefined,
        bio: bio.trim(),
      });
      setCurrentUser((old) => old ? { ...old, ...updated } : old);
      setProfileEditorOpen(false);
      setNotice("Community profile updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Profile update failed.");
    } finally {
      setProfileBusy(false);
    }
  };

  const followUser = async (userId: string) => {
    if (!token) return;
    try {
      await api.community.follow(token, userId);
      setNotice("You are now following this contributor.");
      reload();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not follow this user.");
    }
  };

  const markNotificationsRead = async () => {
    if (!token || unreadCount === 0) return;
    try {
      await api.community.markAllRead(token);
      setUnreadCount(0);
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update notifications.");
    }
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      setLoading(true);
      setPage((current) => current + 1);
    }
  };

  const changeView = (nextView: CommunityView) => {
    if (nextView === view) return;
    setLoading(true);
    setError(null);
    selectView(nextView);
    setPosts([]);
  };

  const updateHashtag = (tag: string) => applySymbolFilter(`#${tag}`);
  const onPostFilter = (filter: string) => applySymbolFilter(filter);

  const navItems: Array<{ key: CommunityView; icon: typeof UsersRound }> = [
    { key: "home", icon: UsersRound },
    { key: "mine", icon: Pencil },
    { key: "following", icon: UsersRound },
    { key: "saved", icon: BookmarkCheck },
    { key: "trending", icon: TrendingUp },
  ];

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e9b957]">MarketMind Community</p>
          <h1 className="mt-1 text-2xl font-black text-[#f5f5f5]">Market conversations, together</h1>
          <p className="mt-1 text-sm text-[#a7adb4]">Share research, compare perspectives, and discuss stocks with other members.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="gap-1.5 bg-[#e9b957] text-[#151719] font-bold hover:bg-[#d4a543] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Post
          </Button>
          <div className="relative">
            <Button variant="outline" size="sm" onClick={() => setNotificationsOpen((open) => !open)} className="gap-2">
              <Bell className="h-4 w-4" />
              Notifications
              {unreadCount > 0 && <span className="rounded-full bg-[#e9b957] px-1.5 py-0.5 text-[10px] font-bold text-[#151719]">{unreadCount}</span>}
            </Button>
            {notificationsOpen && (
              <div className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-[#34383d] bg-[#1c1f22] p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-sm font-bold">Community notifications</h2>
                  <button onClick={markNotificationsRead} className="text-xs text-[#e9b957] hover:underline">Mark all read</button>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-4 text-xs text-[#a7adb4]">You are all caught up.</p>
                ) : notifications.slice(0, 6).map((item) => (
                  <div key={item.id} className={`border-t border-[#34383d] py-2 text-xs ${item.readAt ? "text-[#818a93]" : "text-[#f5f5f5]"}`}>
                    <p>{notificationText(item)}</p>
                    {item.post && <p className="mt-1 truncate text-[#a7adb4]">{item.post.title || item.post.content}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[190px_minmax(0,1fr)_250px]">
        <aside className="hidden space-y-4 xl:block">
          <section className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-3">
            <h2 className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#818a93]">Your community</h2>
            <nav className="space-y-1">
              {navItems.map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => changeView(key)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    view === key ? "bg-[#292d31] text-[#e9b957]" : "text-[#a7adb4] hover:bg-[#222529] hover:text-[#f5f5f5]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {viewLabels[key]}
                </button>
              ))}
              <button onClick={() => changeView("popular")} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium ${view === "popular" ? "bg-[#292d31] text-[#e9b957]" : "text-[#a7adb4] hover:bg-[#222529]"}`}>
                <ChartNoAxesColumnIncreasing className="h-4 w-4" /> Most Popular
              </button>
            </nav>
          </section>
          <section className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {currentUser && <Avatar author={currentUser} size="small" />}
                <div className="min-w-0">
                  <Link href={currentUser ? `/community/users/${encodeURIComponent(currentUser.id)}` : "/community"} className="block truncate text-xs font-semibold text-[#f5f5f5] hover:text-[#e9b957]">{greetingName}</Link>
                  <p className="truncate text-[11px] text-[#818a93]">{currentUser?.username ? `@${currentUser.username}` : "Complete your profile"}</p>
                </div>
              </div>
              <button onClick={() => setProfileEditorOpen((open) => !open)} aria-label="Edit profile" className="text-[#a7adb4] hover:text-[#e9b957]">
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            {profileEditorOpen && (
              <div className="mt-3 space-y-2 border-t border-[#34383d] pt-3">
                <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Username" maxLength={30} className="w-full rounded-md border border-[#34383d] bg-[#151719] px-2 py-1.5 text-xs outline-none focus:border-[#e9b957]" />
                <textarea value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Short bio" maxLength={280} rows={3} className="w-full resize-y rounded-md border border-[#34383d] bg-[#151719] px-2 py-1.5 text-xs outline-none focus:border-[#e9b957]" />
                <Button size="sm" onClick={() => void saveProfile()} disabled={profileBusy} className="w-full">
                  {profileBusy ? "Saving…" : "Save profile"}
                </Button>
              </div>
            )}
          </section>
        </aside>

        <main className="min-w-0 space-y-3">
          <div className="flex gap-2 overflow-x-auto xl:hidden">
            {navItems.map(({ key }) => (
              <button key={key} onClick={() => changeView(key)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${view === key ? "border-[#e9b957] bg-[#e9b957]/10 text-[#e9b957]" : "border-[#34383d] text-[#a7adb4]"}`}>
                {viewLabels[key]}
              </button>
            ))}
            <button onClick={() => changeView("popular")} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${view === "popular" ? "border-[#e9b957] text-[#e9b957]" : "border-[#34383d] text-[#a7adb4]"}`}>Most Popular</button>
          </div>

          <form onSubmit={(event) => { event.preventDefault(); applySymbolFilter(symbolInput); }} className="flex gap-2">
            <input value={symbolInput} onChange={(event) => setSymbolInput(event.target.value)} placeholder="Filter by ticker or #hashtag" className="min-w-0 flex-1 rounded-lg border border-[#34383d] bg-[#1c1f22] px-3 py-2 text-sm outline-none focus:border-[#e9b957]" />
            <Button type="submit" variant="outline" size="sm">Filter</Button>
            {(symbolFilter || hashtagFilter) && <Button type="button" variant="ghost" size="icon" onClick={() => { setSymbolInput(""); applySymbolFilter(""); }} aria-label="Clear filter"><X className="h-4 w-4" /></Button>}
          </form>

          {/* Compact Trigger Bar -> Opens Create Discussion Modal */}
          <div
            onClick={() => setIsCreateModalOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsCreateModalOpen(true);
              }
            }}
            className="flex items-center gap-3 rounded-xl border border-[#34383d] bg-[#1c1f22] p-3.5 hover:border-[#e9b957]/50 transition-all cursor-pointer group"
          >
            {currentUser ? (
              <Avatar author={currentUser} size="small" />
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e9b957]/25 bg-[#292d31] text-[#e9b957]">
                <Pencil className="h-3.5 w-3.5" />
              </div>
            )}
            <div className="flex-1 rounded-lg border border-[#34383d] bg-[#151719] px-3.5 py-2 text-xs text-[#818a93] group-hover:text-[#c8cdd2] transition-colors">
              Share a stock insight, chart setup, or market question…
            </div>
            <Button
              type="button"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setIsCreateModalOpen(true);
              }}
              className="shrink-0 gap-1.5 bg-[#e9b957] text-[#151719] font-bold hover:bg-[#d4a543] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Post</span>
            </Button>
          </div>

          {notice && <InlineMessage message={notice} onDismiss={() => setNotice(null)} />}
          {error && <InlineMessage message={error} onDismiss={() => setError(null)} isError />}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div>
              <h2 className="text-base font-bold text-[#f5f5f5]">{viewLabels[view]}</h2>
              {(symbolFilter || hashtagFilter) && <p className="mt-0.5 text-xs text-[#a7adb4]">Filtered by {symbolFilter ? `$${symbolFilter}` : `#${hashtagFilter}`}</p>}
            </div>
            <div className="flex gap-1 rounded-lg border border-[#34383d] bg-[#1c1f22] p-1">
              {(["latest", "trending", "popular"] as const).map((sort) => (
                <button
                  key={sort}
                  onClick={() => changeView(sort === "latest" ? "home" : sort)}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold capitalize ${view === (sort === "latest" ? "home" : sort) ? "bg-[#292d31] text-[#e9b957]" : "text-[#818a93] hover:text-[#f5f5f5]"}`}
                >
                  {sort}
                </button>
              ))}
            </div>
          </div>

          {loading && posts.length === 0 ? <FeedSkeleton /> : posts.length ? (
            <div className="space-y-3">
              {posts.map((post) => (
                <CommunityPostCard
                  key={post.id}
                  token={token ?? ""}
                  post={post}
                  currentUserId={currentUser?.id ?? ""}
                  onRefresh={reload}
                  onSymbolClick={onPostFilter}
                />
              ))}
              {hasMore && (
                <Button variant="outline" onClick={loadMore} disabled={loading} className="w-full">
                  {loading ? "Loading…" : "Load more discussions"}
                </Button>
              )}
            </div>
          ) : !loading && !error ? (
            <div className="rounded-xl border border-dashed border-[#34383d] bg-[#1c1f22] px-5 py-12 text-center">
              <MessageCircle className="mx-auto h-7 w-7 text-[#6b7280]" />
              <h3 className="mt-3 text-sm font-bold text-[#f5f5f5]">No discussions here yet</h3>
              <p className="mt-1 text-xs text-[#a7adb4]">Be the first to share a thoughtful market perspective.</p>
            </div>
          ) : null}
        </main>

        <aside className="hidden space-y-3 lg:block">
          <CommunityAside
            overview={overview}
            currentUserId={currentUser?.id ?? ""}
            onSymbolClick={onPostFilter}
            onHashtagClick={updateHashtag}
            onFollow={(userId) => void followUser(userId)}
          />
        </aside>
      </div>

      {/* Create Community Post Popup Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setIsCreateModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-post-modal-title"
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#34383d] bg-[#1c1f22] shadow-2xl overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#34383d] bg-[#222529] px-5 py-4">
              <div className="flex items-center gap-2.5">
                {currentUser ? (
                  <Avatar author={currentUser} size="small" />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e9b957]/15 text-[#e9b957]">
                    <Pencil className="h-4 w-4" />
                  </div>
                )}
                <div>
                  <h2 id="create-post-modal-title" className="text-sm font-bold text-[#f5f5f5]">
                    Create Community Discussion
                  </h2>
                  <p className="text-[11px] text-[#818a93]">
                    Posting as {greetingName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-lg p-1.5 text-[#a7adb4] hover:bg-[#292d31] hover:text-[#f5f5f5] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={(event) => void createPost(event)} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[#a7adb4] mb-1">
                  Title <span className="text-[#6b7280] font-normal">(optional)</span>
                </label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={140}
                  placeholder="e.g. RELIANCE holding above 20-day SMA with volume support"
                  className="w-full rounded-lg border border-[#34383d] bg-[#151719] px-3 py-2 text-sm text-[#f5f5f5] placeholder:text-[#6b7280] outline-none focus:border-[#e9b957]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-[#a7adb4]">
                    Market Perspective <span className="text-[#e45b61]">*</span>
                  </label>
                  <span className="text-[10px] text-[#6b7280]">{content.length} / 5000</span>
                </div>
                <textarea
                  required
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  maxLength={5000}
                  rows={4}
                  placeholder="Share your analysis, thesis, or questions. Keep discussions constructive and analytical."
                  className="w-full resize-y rounded-lg border border-[#34383d] bg-[#151719] px-3 py-2.5 text-sm leading-6 text-[#f5f5f5] placeholder:text-[#6b7280] outline-none focus:border-[#e9b957]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#a7adb4] mb-1">Stock Symbol</label>
                  <input
                    value={symbol}
                    onChange={(event) => setSymbol(event.target.value.toUpperCase())}
                    maxLength={24}
                    placeholder="e.g. RELIANCE, NVDA"
                    className="w-full rounded-lg border border-[#34383d] bg-[#151719] px-3 py-2 text-xs text-[#f5f5f5] placeholder:text-[#6b7280] outline-none focus:border-[#e9b957]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#a7adb4] mb-1">Category</label>
                  <input
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    maxLength={48}
                    placeholder="e.g. Technology"
                    className="w-full rounded-lg border border-[#34383d] bg-[#151719] px-3 py-2 text-xs text-[#f5f5f5] placeholder:text-[#6b7280] outline-none focus:border-[#e9b957]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#a7adb4] mb-1">Hashtags</label>
                  <input
                    value={hashtags}
                    onChange={(event) => setHashtags(event.target.value)}
                    placeholder="nifty50, earnings"
                    className="w-full rounded-lg border border-[#34383d] bg-[#151719] px-3 py-2 text-xs text-[#f5f5f5] placeholder:text-[#6b7280] outline-none focus:border-[#e9b957]"
                  />
                </div>
              </div>

              {/* Sentiment Pills */}
              <div>
                <label className="block text-[11px] font-semibold text-[#a7adb4] mb-1.5">Market Sentiment</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["BULLISH", "NEUTRAL", "BEARISH"] as const).map((option) => {
                    const active = sentiment === option;
                    const activeStyle =
                      option === "BULLISH"
                        ? "border-[#28b77a] bg-[#28b77a]/15 text-[#28b77a]"
                        : option === "BEARISH"
                          ? "border-[#e45b61] bg-[#e45b61]/15 text-[#e45b61]"
                          : "border-[#e9b957] bg-[#e9b957]/15 text-[#e9b957]";
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSentiment(option)}
                        className={`rounded-lg border py-2 text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? activeStyle
                            : "border-[#34383d] bg-[#151719] text-[#a7adb4] hover:text-[#f5f5f5]"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Attachment */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#34383d] bg-[#151719] px-3 py-1.5 text-xs text-[#a7adb4] hover:border-[#e9b957]/50 hover:text-[#f5f5f5] transition-colors">
                  <ImagePlus className="h-4 w-4 text-[#e9b957]" />
                  <span>{image ? "Change image" : "Attach chart / image"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => setPostImage(event.target.files?.[0] ?? null)}
                  />
                </label>
                <span className="text-[11px] text-[#6b7280]">PNG, JPEG or WebP · max 4 MB</span>
              </div>

              {imagePreview && (
                <div className="relative inline-block">
                  <Image
                    src={imagePreview}
                    alt="Selected post attachment preview"
                    width={640}
                    height={400}
                    unoptimized
                    className="max-h-40 rounded-lg border border-[#34383d] object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setPostImage(null)}
                    className="absolute -right-2 -top-2 rounded-full border border-[#34383d] bg-[#151719] p-1 text-[#f5f5f5] hover:text-[#e45b61]"
                    aria-label="Remove selected image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-[#34383d] pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-xs text-[#a7adb4]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={posting || !content.trim()}
                  className="gap-2 bg-[#e9b957] text-[#151719] font-bold hover:bg-[#d4a543] px-5 cursor-pointer"
                >
                  {posting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Publish Discussion
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function CommunityAside({
  overview,
  currentUserId,
  onSymbolClick,
  onHashtagClick,
  onFollow,
}: {
  overview: Awaited<ReturnType<typeof api.community.overview>> | null;
  currentUserId: string;
  onSymbolClick: (symbol: string) => void;
  onHashtagClick: (tag: string) => void;
  onFollow: (id: string) => void;
}) {
  if (!overview) {
    return <div className="h-80 animate-pulse rounded-xl border border-[#34383d] bg-[#1c1f22]" />;
  }
  return (
    <>
      <AsideCard title="Trending stocks" icon={<TrendingUp className="h-4 w-4 text-[#e9b957]" />}>
        <p className="mb-2 text-[10px] leading-4 text-[#818a93]">Ranked by community discussion activity, not price movement.</p>
        {overview.trendingStocks.length ? overview.trendingStocks.map((item) => (
          <button key={item.symbol} onClick={() => onSymbolClick(item.symbol)} className="flex w-full items-center justify-between border-t border-[#34383d]/70 py-2 text-left">
            <span className="text-xs font-semibold text-[#f5f5f5]">${item.symbol}</span>
            <span className="text-[10px] text-[#818a93]">{item.discussions} posts</span>
          </button>
        )) : <EmptyAside>No ticker discussions yet.</EmptyAside>}
      </AsideCard>
      <AsideCard title="Popular hashtags" icon={<Hash className="h-4 w-4 text-[#e9b957]" />}>
        {overview.popularHashtags.length ? overview.popularHashtags.map((item) => (
          <button key={item.hashtag} onClick={() => onHashtagClick(item.hashtag)} className="flex w-full items-center justify-between border-t border-[#34383d]/70 py-2 text-left">
            <span className="text-xs font-semibold text-[#76a9fa]">#{item.hashtag}</span>
            <span className="text-[10px] text-[#818a93]">{item.posts}</span>
          </button>
        )) : <EmptyAside>Hashtags will appear as members post.</EmptyAside>}
      </AsideCard>
      <AsideCard title="Top contributors" icon={<ChartNoAxesColumnIncreasing className="h-4 w-4 text-[#e9b957]" />}>
        {overview.topContributors.length ? overview.topContributors.map((person) => (
          <div key={person.id} className="flex items-center gap-2 border-t border-[#34383d]/70 py-2">
            <Avatar author={person} size="small" />
            <div className="min-w-0">
              <Link href={`/community/users/${encodeURIComponent(person.id)}`} className="block truncate text-xs font-semibold text-[#f5f5f5] hover:text-[#e9b957]">{person.name || (person.username ? `@${person.username}` : "Member")}</Link>
              <p className="text-[10px] text-[#818a93]">{person.posts} posts</p>
            </div>
          </div>
        )) : <EmptyAside>Contributor activity will appear here.</EmptyAside>}
      </AsideCard>
      <AsideCard title="Suggested users" icon={<UsersRound className="h-4 w-4 text-[#e9b957]" />}>
        {overview.suggestedUsers.filter((person) => person.id !== currentUserId).map((person) => (
          <div key={person.id} className="flex items-center gap-2 border-t border-[#34383d]/70 py-2">
            <Avatar author={person} size="small" />
            <div className="min-w-0 flex-1">
              <Link href={`/community/users/${encodeURIComponent(person.id)}`} className="block truncate text-xs font-semibold text-[#f5f5f5] hover:text-[#e9b957]">{person.name || person.username || "Member"}</Link>
              {person.username && <p className="truncate text-[10px] text-[#818a93]">@{person.username}</p>}
            </div>
            <button onClick={() => onFollow(person.id)} className="rounded-md border border-[#34383d] p-1.5 text-[#e9b957] hover:bg-[#292d31]" aria-label={`Follow ${person.username || person.name || "member"}`}><Plus className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {overview.suggestedUsers.length === 0 && <EmptyAside>More profiles will be suggested as members join.</EmptyAside>}
      </AsideCard>
      <AsideCard title="Discussion highlights" icon={<Newspaper className="h-4 w-4 text-[#e9b957]" />}>
        <p className="mb-2 text-[10px] leading-4 text-[#818a93]">Selected by recent community engagement. No market data or price claims are generated.</p>
        {overview.highlights.length ? overview.highlights.map((post) => (
          <div key={post.id} className="border-t border-[#34383d]/70 py-2">
            {post.symbol && <button onClick={() => onSymbolClick(post.symbol!)} className="text-[10px] font-bold text-[#e9b957]">${post.symbol}</button>}
            <p className="mt-1 line-clamp-3 text-xs leading-5 text-[#c8cdd2]">{post.title || post.content}</p>
            <p className="mt-1 text-[10px] text-[#818a93]">{post.commentCount} comments · {post.likeCount} likes</p>
          </div>
        )) : <EmptyAside>No highlights yet.</EmptyAside>}
      </AsideCard>
      <p className="px-1 text-[10px] leading-4 text-[#6b7280]">Member posts are opinions, not investment advice. Verify information independently.</p>
    </>
  );
}

function AsideCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-3">
      <h2 className="mb-2 flex items-center gap-2 text-xs font-bold text-[#f5f5f5]">{icon}{title}</h2>
      {children}
    </section>
  );
}

function EmptyAside({ children }: { children: React.ReactNode }) {
  return <p className="border-t border-[#34383d]/70 py-2 text-[11px] text-[#818a93]">{children}</p>;
}

function InlineMessage({
  message,
  onDismiss,
  isError = false,
}: {
  message: string;
  onDismiss: () => void;
  isError?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${isError ? "border-[#e45b61]/30 bg-[#e45b61]/10 text-[#e45b61]" : "border-[#28b77a]/30 bg-[#28b77a]/10 text-[#28b77a]"}`}>
      <span>{message}</span>
      <button onClick={onDismiss} aria-label="Dismiss message"><X className="h-4 w-4" /></button>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading community posts">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-44 animate-pulse rounded-xl border border-[#34383d] bg-[#1c1f22]" />
      ))}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#a7adb4]">
      <LoaderCircle className="h-5 w-5 animate-spin text-[#e9b957]" />
      Loading your community…
    </div>
  );
}

function notificationText(notification: CommunityNotification) {
  const actor = notification.actor?.name || (notification.actor?.username ? `@${notification.actor.username}` : "A member");
  switch (notification.type) {
    case "POST_LIKE":
      return `${actor} liked your post.`;
    case "POST_COMMENT":
      return `${actor} commented on your post.`;
    case "COMMENT_REPLY":
      return `${actor} replied to your comment.`;
    case "NEW_FOLLOWER":
      return `${actor} started following you.`;
  }
}
