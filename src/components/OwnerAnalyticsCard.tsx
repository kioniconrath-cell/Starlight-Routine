import { useCallback, useEffect, useState } from 'react';
import { Lock, RefreshCw, Users } from 'lucide-react';
import type { User } from 'firebase/auth';
import { OwnerUserStats, isAdminUser, loadOwnerUserStats } from '../lib/firebase';

interface OwnerAnalyticsCardProps {
  user: User | null;
}

export function OwnerAnalyticsCard({ user }: OwnerAnalyticsCardProps) {
  const isOwner = isAdminUser(user);
  const [stats, setStats] = useState<OwnerUserStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const refreshStats = useCallback(async () => {
    if (!user || !isOwner) {
      setStats(null);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const next = await loadOwnerUserStats(user);
      setStats(next);
    } catch {
      setErrorMsg('Could not load user counts right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }, [user, isOwner]);

  useEffect(() => {
    if (isOwner) {
      void refreshStats();
    } else {
      setStats(null);
    }
  }, [isOwner, refreshStats]);

  // Strictly hidden from everyone except the verified app owner
  if (!isOwner) return null;

  return (
    <div className="glass-card p-5 sm:p-6 flex flex-col gap-4 border border-[#6ff0b4]/35 text-start">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-[#6ff0b4] flex items-center gap-2">
            <Users className="w-5 h-5 shrink-0" />
            <span>Private App Users (Only You)</span>
          </h2>
          <p className="text-[13px] text-[#c8cfee] leading-snug inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#ffd07d] shrink-0" />
            <span>Only your verified owner account can see this card. No emails, names, or personal data are tracked.</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshStats()}
          disabled={loading}
          className="btn-glass px-4 py-2 min-h-[42px] text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-[#ffd07d] ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
        </button>
      </div>

      {errorMsg && <p className="text-[13px] text-[#ff9494]">{errorMsg}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#0d1433]/75 border border-white/10 p-4 space-y-0.5">
          <div className="text-[12px] text-[#9aa5d4] font-medium">Total Devices</div>
          <div className="text-3xl font-semibold text-[#f5f3ff] tabular-nums">
            {stats ? stats.totalDevices.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] text-[#9aa5d4]/85">All-time unique</div>
        </div>

        <div className="rounded-2xl bg-[#0d1433]/75 border border-[#6ff0b4]/30 p-4 space-y-0.5">
          <div className="text-[12px] text-[#7cf5be] font-medium">Active Today</div>
          <div className="text-3xl font-semibold text-[#6ff0b4] tabular-nums">
            {stats ? stats.activeToday.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] text-[#9aa5d4]/85">Unique today (UTC)</div>
        </div>

        <div className="rounded-2xl bg-[#0d1433]/75 border border-white/10 p-4 space-y-0.5">
          <div className="text-[12px] text-[#9aa5d4] font-medium">Last 7 Days</div>
          <div className="text-3xl font-semibold text-[#ffd07d] tabular-nums">
            {stats ? stats.active7Days.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] text-[#9aa5d4]/85">Weekly active</div>
        </div>

        <div className="rounded-2xl bg-[#0d1433]/75 border border-white/10 p-4 space-y-0.5">
          <div className="text-[12px] text-[#9aa5d4] font-medium">Signed-In</div>
          <div className="text-3xl font-semibold text-[#7fd4ff] tabular-nums">
            {stats ? stats.signedInDevices.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] text-[#9aa5d4]/85">With parent account</div>
        </div>
      </div>

      {stats && stats.recentSampleSize > 0 && (
        <div className="rounded-2xl bg-[#0d1433]/55 border border-white/8 p-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#c8cfee]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <strong className="text-[#ffd07d] tabular-nums">{stats.trackExplorers}</strong> Explorers (3–8)
            </span>
            <span>
              <strong className="text-[#6ff0b4] tabular-nums">{stats.trackCrew}</strong> Cosmic Crew (9–16)
            </span>
          </div>
          {stats.topLangs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[#9aa5d4] text-[12px]">Top languages:</span>
              {stats.topLangs.map((item) => (
                <span
                  key={item.lang}
                  className="px-2 py-0.5 rounded-full bg-white/8 border border-white/10 text-[11px] font-medium text-[#f5f3ff] tabular-nums"
                >
                  {item.lang} · {item.count}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {stats && (
        <p className="text-[12px] text-[#9aa5d4]">
          Updated {new Date(stats.checkedAtMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Counts begin from when this tracker was added and exclude anyone using the app offline.
        </p>
      )}
    </div>
  );
}
