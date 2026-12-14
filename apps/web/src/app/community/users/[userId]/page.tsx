"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, UserRound, UsersRound } from "lucide-react";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar, CommunityPostCard } from "@/components/community/community-post-card";
import { Button } from "@/components/ui/button";
import { api, type CommunityProfile } from "@/lib/api";

export default function CommunityUserPage() {
  const { userId } = useParams<{ userId: string }>();
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [profile, setProfile] = useState<CommunityProfile | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) return;
    let active = true;
    void (async () => {
      try {
        const sessionToken = await getToken();
        if (!sessionToken) throw new Error("Your sign-in session has expired. Sign in again.");
        const [me, communityProfile] = await Promise.all([
          api.community.me(sessionToken),
          api.community.profile(sessionToken, userId),
        ]);
        if (!active) return;
        setToken(sessionToken);
        setCurrentUserId(me.id);
        setProfile(communityProfile);
      } catch (reason) {
        if (active) {
          setProfile(null);
          setError(reason instanceof Error ? reason.message : "Unable to load this profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn, refreshKey, userId]);

  const toggleFollow = async () => {
    if (!profile || !token) return;
    setBusy(true);
    setError(null);
    try {
      const result = profile.isFollowing
        ? await api.community.unfollow(token, profile.id)
        : await api.community.follow(token, profile.id);
      setProfile((current) => current && {
        ...current,
        isFollowing: result.following,
        followersCount: current.followersCount + (result.following ? 1 : -1),
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the follow.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-4">
        <Link href="/community" className="inline-flex items-center gap-2 text-sm text-[#a7adb4] hover:text-[#e9b957]">
          <ArrowLeft className="h-4 w-4" /> Back to community
        </Link>

        {!isLoaded || loading || (profile?.id !== userId && !error) ? (
          <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#a7adb4]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#e9b957]" /> Loading profile…
          </div>
        ) : !isSignedIn ? (
          <section className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-8 text-center">
            <UsersRound className="mx-auto h-8 w-8 text-[#e9b957]" />
            <h1 className="mt-4 text-xl font-bold text-[#f5f5f5]">Sign in to view community profiles</h1>
            <SignInButton mode="modal"><Button className="mt-4">Sign in</Button></SignInButton>
          </section>
        ) : error && profile?.id !== userId ? (
          <section role="alert" className="rounded-xl border border-[#e45b61]/30 bg-[#e45b61]/10 p-5 text-sm text-[#e45b61]">{error}</section>
        ) : profile?.id === userId ? (
          <>
            <section className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-5 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Avatar author={profile} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-black text-[#f5f5f5]">{profile.name || profile.username || "MarketMind member"}</h1>
                    {profile.id === currentUserId && <span className="rounded-full bg-[#e9b957]/10 px-2 py-1 text-[10px] font-bold text-[#e9b957]">Your profile</span>}
                  </div>
                  {profile.username && <p className="mt-1 text-sm text-[#818a93]">@{profile.username}</p>}
                  {profile.bio && <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-[#c8cdd2]">{profile.bio}</p>}
                  <div className="mt-5 flex flex-wrap gap-5">
                    <Stat label="Posts" value={profile.postCount} />
                    <Stat label="Followers" value={profile.followersCount} />
                    <Stat label="Following" value={profile.followingCount} />
                  </div>
                </div>
                {profile.id !== currentUserId && (
                  <Button onClick={() => void toggleFollow()} disabled={busy} variant={profile.isFollowing ? "outline" : "default"}>
                    {busy ? "Updating…" : profile.isFollowing ? "Following · Unfollow" : "Follow"}
                  </Button>
                )}
              </div>
            </section>

            {error && <p role="alert" className="rounded-lg border border-[#e45b61]/30 bg-[#e45b61]/10 px-3 py-2 text-xs text-[#e45b61]">{error}</p>}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#f5f5f5]">
                <UserRound className="h-4 w-4 text-[#e9b957]" /> Community posts
              </h2>
              {profile.posts.length ? profile.posts.map((post) => (
                <CommunityPostCard
                  key={post.id}
                  token={token}
                  post={post}
                  currentUserId={currentUserId}
                  onRefresh={refresh}
                  onSymbolClick={(symbol) => {
                    router.push(`/community?symbol=${encodeURIComponent(symbol)}`);
                  }}
                />
              )) : (
                <div className="rounded-xl border border-dashed border-[#34383d] bg-[#1c1f22] px-5 py-10 text-center text-sm text-[#818a93]">
                  This member has not posted yet.
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-lg font-bold text-[#f5f5f5]">{value}</p>
      <p className="text-[11px] text-[#818a93]">{label}</p>
    </div>
  );
}
