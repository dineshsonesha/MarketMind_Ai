"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { Avatar } from "@/components/community/community-post-card";
import { Button } from "@/components/ui/button";
import {
  api,
  type CommunityModerationReport,
  type CommunityPost,
} from "@/lib/api";

type Activity = Awaited<ReturnType<typeof api.community.moderationActivity>>;
type Tab = "reports" | "posts";

export default function CommunityModerationPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [reports, setReports] = useState<CommunityModerationReport[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [tab, setTab] = useState<Tab>("reports");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    void (async () => {
      try {
        const sessionToken = await getToken();
        if (!sessionToken) throw new Error("Sign in with an administrator account to moderate community content.");
        const [stats, reportResult, postResult] = await Promise.all([
          api.community.moderationActivity(sessionToken),
          api.community.moderationReports(sessionToken, page),
          api.community.moderationPosts(sessionToken, page),
        ]);
        if (!active) return;
        setToken(sessionToken);
        setActivity(stats);
        setReports(reportResult.items);
        setPosts(postResult.items);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load moderation data.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn, page, refreshKey]);

  const review = async (report: CommunityModerationReport, status: "REVIEWED" | "DISMISSED") => {
    if (!token) return;
    setBusyId(report.id);
    setError(null);
    try {
      await api.community.reviewReport(token, report.id, status);
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the report.");
    } finally {
      setBusyId(null);
    }
  };

  const removeReportedContent = async (report: CommunityModerationReport) => {
    if (!token || !report.target) return;
    const confirmed = window.confirm(`Permanently remove this reported ${report.targetType.toLowerCase()}?`);
    if (!confirmed) return;
    setBusyId(report.id);
    setError(null);
    try {
      if (report.targetType === "POST") await api.community.moderateDeletePost(token, report.targetId);
      else await api.community.moderateDeleteComment(token, report.targetId);
      await api.community.reviewReport(token, report.id, "REVIEWED", "Reported content removed.");
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove the reported content.");
    } finally {
      setBusyId(null);
    }
  };

  const suspendReporter = async (report: CommunityModerationReport) => {
    if (!token || !report.target?.author) return;
    const user = report.target.author;
    const confirmed = window.confirm(`Suspend ${user.name || user.username || "this member"} from community participation?`);
    if (!confirmed) return;
    setBusyId(report.id);
    setError(null);
    try {
      await api.community.suspendUser(token, user.id, true, "Community moderation action");
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not suspend this member.");
    } finally {
      setBusyId(null);
    }
  };

  const deletePost = async (post: CommunityPost) => {
    if (!token || !window.confirm("Permanently delete this post and its discussion?")) return;
    setBusyId(post.id);
    setError(null);
    try {
      await api.community.moderateDeletePost(token, post.id);
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the post.");
    } finally {
      setBusyId(null);
    }
  };

  const changePage = (nextPage: number) => {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#a7adb4]">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#e9b957]" /> Loading moderation workspace…
      </div>
    );
  }

  if (!isSignedIn) {
    return <p className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-5 text-sm text-[#a7adb4]">Sign in with a Clerk account to access community moderation.</p>;
  }

  if (loading && !activity && !error) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#a7adb4]">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#e9b957]" /> Loading moderation workspace…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34383d] pb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#e9b957]/30 bg-[#e9b957]/10 p-2.5 text-[#e9b957]"><ShieldAlert className="h-5 w-5" /></div>
          <div>
            <h1 className="text-xl font-black text-[#f5f5f5]">Community moderation</h1>
            <p className="mt-1 text-xs text-[#a7adb4]">Review reported content and moderate member activity. Access is enforced by the API role.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </header>

      {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#e45b61]/30 bg-[#e45b61]/10 p-3 text-xs text-[#e45b61]"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</div>}

      {activity && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Metric icon={<MessageCircle className="h-4 w-4" />} title="Posts" value={activity.posts} />
          <Metric icon={<MessageCircle className="h-4 w-4" />} title="Comments" value={activity.comments} />
          <Metric icon={<AlertTriangle className="h-4 w-4" />} title="Open reports" value={activity.openReports} />
          <Metric icon={<UsersRound className="h-4 w-4" />} title="Suspended members" value={activity.suspendedUsers} />
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#34383d] bg-[#1c1f22]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34383d] px-4 py-3">
          <div className="flex gap-2">
            {(["reports", "posts"] as const).map((nextTab) => (
              <button
                key={nextTab}
                onClick={() => setTab(nextTab)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${tab === nextTab ? "bg-[#292d31] text-[#e9b957]" : "text-[#a7adb4] hover:text-[#f5f5f5]"}`}
              >
                {nextTab === "reports" ? `Reports (${activity?.openReports ?? 0})` : "All posts"}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#818a93]">Page {page}</span>
        </div>

        {tab === "reports" ? (
          reports.length ? (
            <div className="divide-y divide-[#34383d]">
              {reports.map((report) => (
                <article key={report.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#e45b61]/10 px-2 py-1 text-[10px] font-bold text-[#e45b61]">{report.targetType}</span>
                        <span className={`rounded px-2 py-1 text-[10px] font-bold ${report.status === "OPEN" ? "bg-[#e9b957]/10 text-[#e9b957]" : "bg-[#34383d] text-[#a7adb4]"}`}>{report.status}</span>
                        <span className="text-[11px] text-[#818a93]">Reported by {report.reporter.name || report.reporter.username || "member"} · {new Date(report.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[#f5f5f5]">{report.reason}</p>
                      {report.details && <p className="mt-1 text-xs text-[#a7adb4]">{report.details}</p>}
                      {report.target ? (
                        <div className="mt-3 rounded-lg border border-[#34383d] bg-[#151719] p-3">
                          <p className="text-[11px] text-[#818a93]">Content by {report.target.author.name || report.target.author.username || "member"}</p>
                          {report.target.title && <p className="mt-1 text-sm font-semibold text-[#f5f5f5]">{report.target.title}</p>}
                          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5 text-[#c8cdd2]">{report.target.content}</p>
                        </div>
                      ) : <p className="mt-2 text-xs text-[#818a93]">Reported content has already been removed.</p>}
                    </div>
                    {report.status === "OPEN" && (
                      <div className="flex flex-wrap gap-2">
                        {report.target && <Button size="sm" variant="danger" onClick={() => void removeReportedContent(report)} disabled={busyId === report.id} className="gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Remove content</Button>}
                        {report.target?.author && <Button size="sm" variant="outline" onClick={() => void suspendReporter(report)} disabled={busyId === report.id}>Suspend member</Button>}
                        <Button size="sm" variant="outline" onClick={() => void review(report, "DISMISSED")} disabled={busyId === report.id} className="gap-1.5"><X className="h-3.5 w-3.5" /> Dismiss</Button>
                        <Button size="sm" onClick={() => void review(report, "REVIEWED")} disabled={busyId === report.id} className="gap-1.5"><Check className="h-3.5 w-3.5" /> Resolve</Button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : <EmptyState>No reports on this page.</EmptyState>
        ) : posts.length ? (
          <div className="divide-y divide-[#34383d]">
            {posts.map((post) => (
              <article key={post.id} className="flex items-start gap-3 p-4">
                <Avatar author={post.author} size="small" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#f5f5f5]">{post.author.name || post.author.username || "Member"} <span className="font-normal text-[#818a93]">· {new Date(post.createdAt).toLocaleString()}</span></p>
                  {post.title && <h3 className="mt-1 text-sm font-bold text-[#f5f5f5]">{post.title}</h3>}
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#c8cdd2]">{post.content}</p>
                  <p className="mt-2 text-[10px] text-[#818a93]">{post.likeCount} likes · {post.commentCount} comments · {post.sentiment}</p>
                </div>
                <Button size="sm" variant="danger" onClick={() => void deletePost(post)} disabled={busyId === post.id} aria-label="Delete post"><Trash2 className="h-4 w-4" /></Button>
              </article>
            ))}
          </div>
        ) : <EmptyState>No posts on this page.</EmptyState>}

        <div className="flex justify-between border-t border-[#34383d] p-3">
          <Button size="sm" variant="outline" onClick={() => changePage(page - 1)} disabled={page <= 1 || loading}>Previous</Button>
          <Button size="sm" variant="outline" onClick={() => changePage(page + 1)} disabled={loading || (tab === "reports" ? reports.length < 20 : posts.length < 20)}>Next</Button>
        </div>
      </section>
    </div>
  );
}

function Metric({ icon, title, value }: { icon: React.ReactNode; title: string; value: number }) {
  return (
    <div className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-4">
      <div className="flex items-center justify-between text-[#a7adb4]"><span className="text-xs">{title}</span><span className="text-[#e9b957]">{icon}</span></div>
      <p className="mt-2 text-2xl font-black text-[#f5f5f5]">{value}</p>
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="px-4 py-10 text-center text-sm text-[#818a93]">{children}</div>;
}
