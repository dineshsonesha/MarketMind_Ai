"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bookmark,
  BookmarkCheck,
  Flag,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Send,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { api, type CommunityComment, type CommunityPost } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface CommunityPostCardProps {
  token: string;
  post: CommunityPost;
  currentUserId: string;
  onRefresh: () => void;
  onSymbolClick: (symbol: string) => void;
}

function authorLabel(author: CommunityPost["author"]) {
  return author.username ? `@${author.username}` : author.name || "MarketMind member";
}

export function CommunityPostCard({
  token,
  post,
  currentUserId,
  onRefresh,
  onSymbolClick,
}: CommunityPostCardProps) {
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<CommunityComment | null>(null);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ownPost = post.authorId === currentUserId;

  const showError = (reason: unknown) => {
    setError(reason instanceof Error ? reason.message : "The action could not be completed.");
  };

  const toggleLike = async () => {
    setBusy(true);
    setError(null);
    try {
      if (post.isLiked) await api.community.unlike(token, post.id);
      else await api.community.like(token, post.id);
      onRefresh();
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const toggleSave = async () => {
    setBusy(true);
    setError(null);
    try {
      if (post.isSaved) await api.community.unsave(token, post.id);
      else await api.community.save(token, post.id);
      onRefresh();
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const toggleComments = async () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    setError(null);
    if (next) {
      try {
        setComments(await api.community.comments(token, post.id));
      } catch (reason) {
        showError(reason);
      }
    }
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.community.createComment(token, post.id, commentText, replyTo?.id);
      setCommentText("");
      setReplyTo(null);
      setComments(await api.community.comments(token, post.id));
      onRefresh();
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const deletePost = async () => {
    if (!window.confirm("Delete this post and its discussion? This cannot be undone.")) return;
    setBusy(true);
    setError(null);
    try {
      await api.community.deletePost(token, post.id);
      onRefresh();
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const updatePost = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.community.updatePost(token, post.id, { content: editText });
      setEditing(false);
      setNotice("Post updated.");
      onRefresh();
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const reportPost = async () => {
    const reason = window.prompt("Why are you reporting this post?");
    if (!reason?.trim()) return;
    setError(null);
    try {
      await api.community.reportPost(token, post.id, reason.trim());
      setNotice("Report submitted for moderator review.");
    } catch (requestError) {
      showError(requestError);
    }
  };

  const reportComment = async (comment: CommunityComment) => {
    const reason = window.prompt("Why are you reporting this comment?");
    if (!reason?.trim()) return;
    setError(null);
    try {
      await api.community.reportComment(token, comment.id, reason.trim());
      setNotice("Comment report submitted for moderator review.");
    } catch (requestError) {
      showError(requestError);
    }
  };

  const sharePost = async () => {
    const url = `${window.location.origin}/community?post=${encodeURIComponent(post.id)}`;
    try {
      if (navigator.share) await navigator.share({ title: post.title || "Community discussion", url });
      else {
        await navigator.clipboard.writeText(url);
        setNotice("Post link copied.");
      }
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name !== "AbortError") showError(shareError);
    }
  };

  const updateComment = async (comment: CommunityComment) => {
    const content = window.prompt("Edit your comment", comment.content);
    if (!content?.trim()) return;
    setBusy(true);
    try {
      await api.community.updateComment(token, comment.id, content.trim());
      setComments(await api.community.comments(token, post.id));
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (comment: CommunityComment) => {
    if (!window.confirm("Delete this comment and its replies?")) return;
    setBusy(true);
    try {
      await api.community.deleteComment(token, comment.id);
      setComments(await api.community.comments(token, post.id));
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  };

  const renderComment = (comment: CommunityComment, isReply = false) => (
    <div key={comment.id} className={isReply ? "ml-8 border-l border-[#34383d] pl-3" : ""}>
      <div className="flex items-start gap-2.5 py-3">
        <Avatar author={comment.author} size="small" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href={`/community/users/${encodeURIComponent(comment.authorId)}`} className="text-xs font-semibold text-[#f5f5f5] hover:text-[#e9b957]">
              {comment.author.name || authorLabel(comment.author)}
            </Link>
            <span className="text-[11px] text-[#6b7280]">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#c8cdd2]">{comment.content}</p>
          <div className="mt-1.5 flex flex-wrap gap-3">
            {!isReply && (
              <button
                onClick={() => setReplyTo(comment)}
                className="text-[11px] font-medium text-[#a7adb4] hover:text-[#e9b957]"
              >
                Reply
              </button>
            )}
            {comment.authorId === currentUserId && (
              <>
                <button onClick={() => void updateComment(comment)} className="text-[11px] text-[#a7adb4] hover:text-[#e9b957]">
                  Edit
                </button>
                <button onClick={() => void deleteComment(comment)} className="text-[11px] text-[#a7adb4] hover:text-[#e45b61]">
                  Delete
                </button>
              </>
            )}
            {comment.authorId !== currentUserId && (
              <button onClick={() => void reportComment(comment)} className="text-[11px] text-[#a7adb4] hover:text-[#e9b957]">
                Report
              </button>
            )}
          </div>
        </div>
      </div>
      {comment.replies?.map((reply) => renderComment(reply, true))}
    </div>
  );

  return (
    <article className="rounded-xl border border-[#34383d] bg-[#1c1f22] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar author={post.author} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href={`/community/users/${encodeURIComponent(post.author.id)}`} className="text-sm font-bold text-[#f5f5f5] hover:text-[#e9b957]">
              {post.author.name || authorLabel(post.author)}
            </Link>
            {post.author.username && (
              <Link href={`/community/users/${encodeURIComponent(post.author.id)}`} className="text-xs text-[#818a93] hover:text-[#e9b957]">@{post.author.username}</Link>
            )}
            <span className="text-xs text-[#6b7280]">
              · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
          </div>
          {post.title && <h2 className="mt-2 text-base font-semibold text-[#f5f5f5]">{post.title}</h2>}
          {editing ? (
            <div className="mt-3 space-y-2">
              <textarea
                value={editText}
                onChange={(event) => setEditText(event.target.value)}
                maxLength={5000}
                rows={4}
                className="w-full resize-y rounded-lg border border-[#34383d] bg-[#151719] p-3 text-sm text-[#f5f5f5] outline-none focus:border-[#e9b957]"
                aria-label="Edit post text"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={() => void updatePost()} disabled={busy || !editText.trim()}>
                  Save edit
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#c8cdd2]">
              {post.content}
            </p>
          )}
          {post.symbol && (
            <button
              onClick={() => onSymbolClick(post.symbol!)}
              className="mt-3 inline-flex rounded-md border border-[#e9b957]/30 bg-[#e9b957]/10 px-2 py-1 text-xs font-bold text-[#e9b957] hover:bg-[#e9b957]/20"
            >
              ${post.symbol}
            </button>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                post.sentiment === "BULLISH"
                  ? "bg-[#28b77a]/10 text-[#28b77a]"
                  : post.sentiment === "BEARISH"
                    ? "bg-[#e45b61]/10 text-[#e45b61]"
                    : "bg-[#34383d] text-[#a7adb4]"
              }`}
            >
              {post.sentiment}
            </span>
            {post.category && <span className="text-[11px] text-[#818a93]">{post.category}</span>}
            {post.hashtags.map((tag) => (
              <button
                key={tag}
                onClick={() => onSymbolClick(`#${tag}`)}
                className="text-xs text-[#76a9fa] hover:underline"
              >
                #{tag}
              </button>
            ))}
          </div>
          {post.imageUrl && (
            <Image
              src={api.community.mediaUrl(post.imageUrl)}
              alt={post.title ? `Attachment for ${post.title}` : "Community post attachment"}
              width={1280}
              height={720}
              unoptimized
              className="mt-3 max-h-[28rem] w-full rounded-lg border border-[#34383d] object-contain"
            />
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#34383d] pt-3">
            <ActionButton
              onClick={() => void toggleLike()}
              disabled={busy}
              active={post.isLiked}
              label={`${post.likeCount ?? 0} likes`}
              icon={<Heart className={`h-4 w-4 ${post.isLiked ? "fill-current" : ""}`} />}
            />
            <ActionButton
              onClick={() => void toggleComments()}
              label={`${post.commentCount ?? 0} comments`}
              icon={<MessageCircle className="h-4 w-4" />}
            />
            <ActionButton
              onClick={() => void toggleSave()}
              disabled={busy}
              active={post.isSaved}
              label={post.isSaved ? "Saved" : "Save"}
              icon={post.isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            />
            <ActionButton onClick={() => void sharePost()} label="Share" icon={<Share2 className="h-4 w-4" />} />
            {ownPost ? (
              <>
                <button onClick={() => setEditing(true)} className="ml-auto rounded-md p-2 text-[#a7adb4] hover:bg-[#292d31] hover:text-[#e9b957]" aria-label="Edit post">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => void deletePost()} className="rounded-md p-2 text-[#a7adb4] hover:bg-[#e45b61]/10 hover:text-[#e45b61]" aria-label="Delete post">
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button onClick={() => void reportPost()} className="ml-auto rounded-md p-2 text-[#a7adb4] hover:bg-[#292d31] hover:text-[#e9b957]" aria-label="Report post">
                <Flag className="h-4 w-4" />
              </button>
            )}
          </div>
          {commentsOpen && (
            <section className="mt-2 border-t border-[#34383d] pt-2" aria-label="Comments">
              {comments.length === 0 && <p className="py-3 text-xs text-[#818a93]">No comments yet. Start the discussion.</p>}
              <div className="divide-y divide-[#34383d]/60">{comments.map((comment) => renderComment(comment))}</div>
              <div className="mt-2 rounded-lg border border-[#34383d] bg-[#151719] p-2.5">
                {replyTo && (
                  <div className="mb-2 flex items-center justify-between text-xs text-[#a7adb4]">
                    <span>Replying to {authorLabel(replyTo.author)}</span>
                    <button onClick={() => setReplyTo(null)} aria-label="Cancel reply"><X className="h-3.5 w-3.5" /></button>
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    maxLength={2000}
                    rows={2}
                    placeholder={replyTo ? "Write a reply…" : "Add to the discussion…"}
                    className="min-h-10 flex-1 resize-y bg-transparent p-1 text-sm text-[#f5f5f5] outline-none placeholder:text-[#6b7280]"
                    aria-label="Write a comment"
                  />
                  <Button size="icon" onClick={() => void submitComment()} disabled={busy || !commentText.trim()} aria-label="Send comment">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </section>
          )}
          {(error || notice) && (
            <div className={`mt-2 flex items-center justify-between text-xs ${error ? "text-[#e45b61]" : "text-[#28b77a]"}`}>
              <span>{error || notice}</span>
              <button onClick={() => { setError(null); setNotice(null); }} aria-label="Dismiss message">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
        {!ownPost && <MoreHorizontal className="h-4 w-4 shrink-0 text-[#6b7280]" aria-hidden="true" />}
      </div>
    </article>
  );
}

export function Avatar({
  author,
  size = "normal",
}: {
  author: CommunityPost["author"];
  size?: "normal" | "small";
}) {
  const dimensions = size === "small" ? "h-7 w-7 text-[10px]" : "h-10 w-10 text-xs";
  return author.imageUrl ? (
    <Image
      src={author.imageUrl}
      alt=""
      width={size === "small" ? 28 : 40}
      height={size === "small" ? 28 : 40}
      unoptimized
      className={`${dimensions} shrink-0 rounded-full border border-[#34383d] object-cover`}
    />
  ) : (
    <div className={`${dimensions} flex shrink-0 items-center justify-center rounded-full border border-[#e9b957]/20 bg-[#292d31] font-bold text-[#e9b957]`}>
      {(author.name || author.username || "M").slice(0, 1).toUpperCase()}
    </div>
  );
}

function ActionButton({
  onClick,
  icon,
  label,
  active = false,
  disabled = false,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors disabled:opacity-50 ${
        active ? "text-[#e9b957]" : "text-[#a7adb4] hover:bg-[#292d31] hover:text-[#f5f5f5]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
