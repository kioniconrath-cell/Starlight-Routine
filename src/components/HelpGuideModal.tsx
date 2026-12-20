import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  HelpCircle,
  Home,
  ListChecks,
  Pencil,
  Rocket,
  Settings,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { ScreenId } from '../types';

interface HelpGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate?: (screen: ScreenId) => void;
  mascotName: string;
}

const NAV_ROWS: { id: ScreenId; title: string; desc: string; Icon: typeof Home; color: string }[] = [
  {
    id: 'home',
    title: 'Home',
    desc: 'Say hi to your buddy, hear a fun greeting, and jump into missions or the night sky.',
    Icon: Home,
    color: 'text-[#ffd07d]',
  },
  {
    id: 'missions',
    title: 'Missions',
    desc: 'Pick your age group (3–8 or 9–16), choose a routine, and power up each step together.',
    Icon: ListChecks,
    color: 'text-[#6ff0b4]',
  },
  {
    id: 'journey',
    title: 'Journey (Planets)',
    desc: 'See all 16 worlds. Tap unlocked worlds to read real space facts and equip new gear!',
    Icon: Sparkles,
    color: 'text-[#ffd07d]',
  },
  {
    id: 'stars',
    title: 'Stars',
    desc: 'Explore constellations and planets in the sky—with drag, phone sensors, or optional camera.',
    Icon: Compass,
    color: 'text-[#9bd8ff]',
  },
  {
    id: 'draw',
    title: 'Draw',
    desc: 'Draw or reshape your buddy anytime, or switch styles and colors with the picker.',
    Icon: Pencil,
    color: 'text-[#f8b4d9]',
  },
  {
    id: 'parent',
    title: 'Parents',
    desc: 'Adjust sound, voice, sensory comfort, custom missions, parental lock, and cloud sync.',
    Icon: Settings,
    color: 'text-[#bfc6e8]',
  },
];

export function HelpGuideModal({ open, onClose, onNavigate, mascotName }: HelpGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How Starlight Routine Works"
      className="fixed inset-0 z-[120] bg-[#050817]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-lg max-vh-modal flex flex-col overflow-hidden border border-white/20 text-start pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 p-4 sm:p-5 pb-3.5 border-b border-white/10 bg-[#10183a]/72">
          <div className="flex items-center gap-2.5 min-w-0">
            <HelpCircle className="w-6 h-6 text-[#ffd07d] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-[#f5f3ff] leading-tight truncate">
                How to Use Starlight
              </h2>
              <p className="text-[12px] text-[#bfc6e8] truncate">
                A quick, calm guide for kids &amp; grown-ups
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="btn-glass w-10 h-10 !p-0 shrink-0 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll p-4 sm:p-5 space-y-5">
          {/* How to Complete a Mission */}
          <section className="rounded-2xl bg-[#6ff0b4]/10 border border-[#6ff0b4]/35 p-4 space-y-2.5">
            <h3 className="text-[16px] font-semibold text-[#6ff0b4] flex items-center gap-2">
              <Rocket className="w-4 h-4 shrink-0" />
              <span>How Missions Work</span>
            </h3>
            <ol className="space-y-2 text-[14px] text-[#e5e9fc] leading-snug list-decimal list-inside">
              <li>
                Open <strong>Missions</strong> and choose <strong>Ages 3–8</strong> or <strong>Ages 9–16</strong>.
              </li>
              <li>
                Tap <strong>Start</strong> on any routine card to read the steps one at a time with {mascotName}.
              </li>
              <li>
                Do the real-life step at your own pace—you can tap <strong>Read Aloud</strong> or try the optional{' '}
                <strong>Calm Timer</strong> if it helps!
              </li>
              <li>
                When you finish, <strong>press &amp; hold the Charge button</strong> OR{' '}
                <strong>tap all 3 stars</strong> to power up. (No stressing or rushing!)
              </li>
              <li>
                Finishing missions unlocks new worlds and cool gear in <strong>Journey</strong>!
              </li>
            </ol>
          </section>

          {/* Navigation Map */}
          <section className="space-y-2.5">
            <h3 className="text-[16px] font-semibold text-[#ffd07d] flex items-center gap-2">
              <Star className="w-4 h-4 shrink-0" />
              <span>Where Everything Lives</span>
            </h3>
            <div className="space-y-2">
              {NAV_ROWS.map(({ id, title, desc, Icon, color }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate?.(id);
                    onClose();
                  }}
                  className="w-full choice-card p-3 flex items-start gap-3 text-start cursor-pointer hover:brightness-110"
                >
                  <div className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[#f5f3ff]">{title}</div>
                    <div className="text-[13px] text-[#c3caeb] leading-snug">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Quick Tips */}
          <section className="rounded-2xl bg-[#10183a]/70 border border-white/10 p-4 space-y-2">
            <h3 className="text-[15px] font-semibold text-[#ffd07d] flex items-center gap-2">
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Good to Know</span>
            </h3>
            <ul className="space-y-1.5 text-[13px] text-[#dce2f9] leading-snug">
              <li>
                • <strong>Sound button (top-right):</strong> Mute or unmute anytime. Quiet mode still shows gentle visual cues.
              </li>
              <li>
                • <strong>Planet Read Aloud:</strong> Tap Read Aloud on any unlocked planet; tap again or close the card to stop.
              </li>
              <li>
                • <strong>Made a mistake on a step?</strong> Tap <strong>Back</strong> or any earlier star dot to return smoothly.
              </li>
              <li>
                • <strong>Progress saves automatically</strong> on this device. Grown-ups can optionally sign in under <strong>Parents</strong> to sync across devices.
              </li>
            </ul>
          </section>

          <button
            type="button"
            onClick={onClose}
            className="btn-primary w-full min-h-[48px] text-[16px] font-semibold cursor-pointer"
          >
            Got It — Let’s Explore!
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
