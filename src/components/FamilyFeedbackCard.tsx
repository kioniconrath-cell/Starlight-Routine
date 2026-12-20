import { useCallback, useEffect, useState } from 'react';
import { MessageSquareHeart, Send, Star, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  FeedbackEntry,
  FeedbackTopic,
  deleteFamilyFeedback,
  friendlyAuthError,
  isAdminUser,
  loadFamilyFeedback,
  signInWithGooglePopup,
  submitFamilyFeedback,
} from '../lib/firebase';

const TOPICS: { id: FeedbackTopic; label: string }[] = [
  { id: 'love', label: 'Love it' },
  { id: 'idea', label: 'Idea' },
  { id: 'bug', label: 'Bug / Fix' },
  { id: 'question', label: 'Question' },
];

const TOPIC_BADGE: Record<FeedbackTopic, string> = {
  love: 'Love it',
  idea: 'Idea',
  bug: 'Bug / Fix',
  question: 'Question',
};

interface FamilyFeedbackCardProps {
  user: User | null;
}

export function FamilyFeedbackCard({ user }: FamilyFeedbackCardProps) {
  const isAdmin = isAdminUser(user);
  const [rating, setRating] = useState(5);
  const [topic, setTopic] = useState<FeedbackTopic>('love');
  const [authorLabel, setAuthorLabel] = useState('');
  const [message, setMessage] = useState('');
  const [deviceNote, setDeviceNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusIsErr, setStatusIsErr] = useState(false);
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const refreshEntries = useCallback(async () => {
    if (!user) {
      setEntries([]);
      return;
    }
    setLoadingList(true);
    try {
      const list = await loadFamilyFeedback(user);
      setEntries(list);
    } catch {
      // Keep UI calm if offline or rules not yet propagated
    } finally {
      setLoadingList(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshEntries();
  }, [refreshEntries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (message.trim().length < 3) {
      setStatusIsErr(true);
      setStatusMsg('Please write at least a short note (3+ characters).');
      return;
    }
    setBusy(true);
    setStatusMsg('');
    try {
      await submitFamilyFeedback(user, {
        authorLabel,
        rating,
        topic,
        message,
        deviceNote,
      });
      setMessage('');
      setDeviceNote('');
      setStatusIsErr(false);
      setStatusMsg('Thank you so much! Your feedback was sent safely to the creator.');
      await refreshEntries();
    } catch (err) {
      setStatusIsErr(true);
      setStatusMsg(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFamilyFeedback(id);
      setEntries((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setStatusIsErr(true);
      setStatusMsg('Could not delete that note right now. Please try again.');
    }
  };

  const avgRating =
    entries.length > 0
      ? (entries.reduce((sum, e) => sum + e.rating, 0) / entries.length).toFixed(1)
      : null;

  return (
    <div className="glass-card p-5 flex flex-col gap-4 text-start">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-[#ffd07d] flex items-center gap-2">
          <MessageSquareHeart className="w-5 h-5 text-[#6ff0b4] shrink-0" />
          <span>{isAdmin ? 'Family Feedback Inbox (Owner View)' : 'Share Feedback & Ideas'}</span>
        </h2>
        <p className="text-[14px] text-[#c8cfee] leading-relaxed">
          {isAdmin
            ? 'You are signed in as the app owner, so you can read and manage comments submitted by families below. Only you and the sender can see each note.'
            : 'Have an idea, bug report, or quick opinion? Send a note straight to the creator—only you and the app owner can see it, keeping Starlight spam-free and kid-safe.'}
        </p>
      </div>

      {!user ? (
        <div className="rounded-2xl bg-[#10183a]/70 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] text-[#dce2f9] max-w-md leading-snug">
            Sign in with Google (free) to leave a rating or comment so bots can’t spam the app.
          </p>
          <button
            type="button"
            onClick={async () => {
              setStatusMsg('');
              try {
                await signInWithGooglePopup();
              } catch (err) {
                setStatusIsErr(true);
                setStatusMsg(friendlyAuthError(err));
              }
            }}
            className="btn-primary min-h-[44px] px-5 py-2 text-[14px] font-semibold cursor-pointer whitespace-nowrap"
          >
            Sign in to Comment
          </button>
          {statusMsg && (
            <p className={`w-full text-[13px] ${statusIsErr ? 'text-[#ff9494]' : 'text-[#6ff0b4]'}`}>
              {statusMsg}
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" role="group" aria-label="Star rating">
              <span className="text-[13px] text-[#c3caeb] mr-1">Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} out of 5 stars`}
                  className="p-1 cursor-pointer transition-transform active:scale-95"
                >
                  <Star
                    className={`w-6 h-6 ${
                      n <= rating ? 'text-[#ffc060] fill-[#ffc060]' : 'text-white/25'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Feedback topic">
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopic(t.id)}
                  className={`px-3 py-1.5 min-h-[34px] rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                    topic === t.id ? 'btn-glass-amber' : 'btn-glass text-[#c3caeb]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={authorLabel}
              onChange={(e) => setAuthorLabel(e.target.value.slice(0, 40))}
              maxLength={40}
              placeholder="Name or nickname (optional, e.g. Mom of 2)"
              aria-label="Optional nickname"
              className="w-full rounded-xl bg-[#0b1230]/80 border border-white/15 px-3.5 py-2.5 text-[14px] text-[#f5f3ff] placeholder:text-[#9aa5d4]/70"
            />
            <input
              type="text"
              value={deviceNote}
              onChange={(e) => setDeviceNote(e.target.value.slice(0, 80))}
              maxLength={80}
              placeholder="Phone / device (optional, e.g. iPhone 14)"
              aria-label="Optional phone or device"
              className="w-full rounded-xl bg-[#0b1230]/80 border border-white/15 px-3.5 py-2.5 text-[14px] text-[#f5f3ff] placeholder:text-[#9aa5d4]/70"
            />
          </div>

          <div className="space-y-1">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 600))}
              maxLength={600}
              rows={3}
              required
              placeholder="What do you like, or what should we improve next?"
              aria-label="Your feedback message"
              className="w-full rounded-2xl bg-[#0b1230]/80 border border-white/15 px-3.5 py-2.5 text-[14px] text-[#f5f3ff] placeholder:text-[#9aa5d4]/70 resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#9aa5d4]">
              <span className="tabular-nums">{message.length} / 600 characters</span>
              <button
                type="submit"
                disabled={busy}
                className="btn-mint min-h-[42px] px-5 py-2 text-[14px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{busy ? 'Sending…' : 'Send Feedback'}</span>
              </button>
            </div>
          </div>

          {statusMsg && (
            <p className={`text-[13px] font-medium ${statusIsErr ? 'text-[#ff9494]' : 'text-[#6ff0b4]'}`}>
              {statusMsg}
            </p>
          )}
        </form>
      )}

      {user && (
        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#c3caeb]">
            <span className="font-semibold text-[#f5f3ff]">
              {isAdmin ? `Submitted Comments (${entries.length})` : `Your Sent Notes (${entries.length})`}
            </span>
            {avgRating && (
              <span className="text-[#ffd07d] font-medium tabular-nums">
                Avg: ★ {avgRating} / 5
              </span>
            )}
          </div>

          {loadingList ? (
            <p className="text-[13px] text-[#9aa5d4]">Loading notes…</p>
          ) : entries.length === 0 ? (
            <p className="text-[13px] text-[#9aa5d4]">
              {isAdmin
                ? 'No feedback notes yet—once parents send one, it will appear right here!'
                : 'You have not sent any notes yet.'}
            </p>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto modal-scroll pr-1">
              {entries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#0b1230]/75 border border-white/10 p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="text-[#ffc060] font-semibold tabular-nums">
                        {'★'.repeat(item.rating)}
                        {'☆'.repeat(Math.max(0, 5 - item.rating))}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/8 text-[#6ff0b4] font-medium">
                        {TOPIC_BADGE[item.topic]}
                      </span>
                      <span className="text-[#f5f3ff] font-medium">
                        {item.authorLabel || 'Family'}
                      </span>
                      {item.deviceNote && (
                        <span className="text-[#9aa5d4]">· {item.deviceNote}</span>
                      )}
                      {item.createdAtMs > 0 && (
                        <span className="text-[#9aa5d4] tabular-nums">
                          · {new Date(item.createdAtMs).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-[14px] text-[#e5e9fc] leading-snug break-words">
                      {item.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete feedback note"
                    className="btn-glass w-9 h-9 !p-0 shrink-0 flex items-center justify-center text-[#ff9494] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
