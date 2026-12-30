import { useEffect, useState } from 'react';
import {
  Brain,
  Check,
  Cloud,
  Ear,
  Eye,
  EyeOff,
  Hand,
  KeyRound,
  Lock,
  LogOut,
  Music,
  Plus,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  AccessibilitySettings,
  AgeGroup,
  AgeTrack,
  AmbStyleKey,
  AppState,
  AudioSettings,
  CaptionPosition,
  CaptionSize,
  ColorBlindMode,
  CrewAccentKey,
  LangPack,
  MascotId,
  MeteorColorKey,
  MeteorTypeKey,
  MissionCategory,
  MissionPack,
  MusicStyleKey,
  NovaColorKey,
  ParentalLockSettings,
  SensorySettings,
  StudioVoiceKey,
  TextScale,
  VoiceSource,
  VoiceStyleKey,
} from '../types';
import { MascotStylePicker } from './MascotStylePicker';
import { FamilyFeedbackCard } from './FamilyFeedbackCard';
import { OwnerAnalyticsCard } from './OwnerAnalyticsCard';
import { fmt, personalizeText, tr } from '../data/i18n';
import { MISSION_CATEGORIES, getAgesForTrack } from '../data/missions';
import { AMB_STYLES, MUSIC_STYLES, STUDIO_VOICES, VOICE_STYLES } from '../utils/storage';
import { getVoicesForLang, pickVoiceForLang, spaceAudio } from '../utils/audio';
import {
  clearLockFailures,
  getLockoutRemainingSec,
  hashPasscode,
  recordLockFailure,
  scorePasswordStrength,
  validatePasscode,
  verifyPasscode,
} from '../utils/security';
import {
  changeAccountPassword,
  friendlyAuthError,
  resendVerification,
  resetEmailPassword,
  signInEmail,
  signInWithGooglePopup,
  signOutAccount,
  signUpEmail,
} from '../lib/firebase';

interface ParentSettingsProps {
  state: AppState;
  lang: LangPack;
  stepsText: string;
  user: User | null;
  isUnlocked: boolean;
  onUnlock: () => void;
  onLockNow: () => void;
  onUpdateLock: (next: ParentalLockSettings) => void;
  onSyncCloud: () => Promise<void>;
  onChangeMascot: (id: MascotId) => void;
  onChangeNovaColor: (c: NovaColorKey) => void;
  onChangeMeteorType: (t: MeteorTypeKey) => void;
  onChangeMeteorColor: (c: MeteorColorKey) => void;
  onChangeCrewAccent: (c: CrewAccentKey) => void;
  onChangeTrack: (track: AgeTrack) => void;
  onToggleHoverDraw: (val: boolean) => void;
  onToggleHoverPan: (val: boolean) => void;
  onUpdateSensory: (patch: Partial<SensorySettings>) => void;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onUpdateAudio: (patch: Partial<AudioSettings>) => void;
  onSaveSteps: (lines: string[]) => void;
  onAddCustomMission: (mission: MissionPack) => void;
  onDeleteCustomMission: (id: string) => void;
  onRedraw: () => void;
  onEraseAll: () => void;
  onTestSfx: () => void;
  onTestVoice: () => void;
}

const CUSTOM_MISSION_EMOJIS = ['🚀', '🌟', '🪥', '📚', '🧹', '💧', '🎨', '🎧'];


export function ParentSettings({
  state,
  lang,
  stepsText,
  user,
  isUnlocked,
  onUnlock,
  onLockNow,
  onUpdateLock,
  onSyncCloud,
  onChangeMascot,
  onChangeNovaColor,
  onChangeMeteorType,
  onChangeMeteorColor,
  onChangeCrewAccent,
  onChangeTrack,
  onToggleHoverDraw,
  onToggleHoverPan,
  onUpdateSensory,
  onUpdateAccessibility,
  onUpdateAudio,
  onSaveSteps,
  onAddCustomMission,
  onDeleteCustomMission,
  onRedraw,
  onEraseAll,
  onTestSfx,
  onTestVoice,
}: ParentSettingsProps) {
  const [draftSteps, setDraftSteps] = useState(stepsText);
  const [savedFlash, setSavedFlash] = useState(false);
  // 2-step erase confirmation: 0 = idle, 1 = first warning, 2 = final confirmation
  const [eraseStep, setEraseStep] = useState<0 | 1 | 2>(0);
  const [matchedVoices, setMatchedVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Custom Family Mission Builder state
  const [cmTitle, setCmTitle] = useState('');
  const [cmTrack, setCmTrack] = useState<AgeTrack>(state.ageTrack);
  const [cmAge, setCmAge] = useState<AgeGroup>(
    state.ageTrack === '9-16' ? 'tweens' : 'early'
  );
  const [cmCat, setCmCat] = useState<MissionCategory>('morning');
  const [cmEmoji, setCmEmoji] = useState('🚀');
  const [cmXp, setCmXp] = useState(15);
  const [cmSteps, setCmSteps] = useState('');
  const [cmMsg, setCmMsg] = useState('');
  const [cmIsErr, setCmIsErr] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [studioAvailable, setStudioAvailable] = useState<boolean | null>(null);

  // Parental lock gate & setup state
  const [unlockInput, setUnlockInput] = useState('');
  const [showUnlock, setShowUnlock] = useState(false);
  const [unlockMsg, setUnlockMsg] = useState('');
  const [cooldownSec, setCooldownSec] = useState(() => getLockoutRemainingSec());

  const [newCode, setNewCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [showNewCode, setShowNewCode] = useState(false);
  const [lockMsg, setLockMsg] = useState('');
  const [lockIsErr, setLockIsErr] = useState(false);

  // Firebase Parent Account Auth state
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newAccountPw, setNewAccountPw] = useState('');
  const [sameAsLockChecked, setSameAsLockChecked] = useState(state.parentLock.sameAsAccount);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState('');
  const [authIsErr, setAuthIsErr] = useState(false);
  const [cloudFlash, setCloudFlash] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const p = (s: string) => personalizeText(s, state.mascotId);
  const hasPasswordProvider = Boolean(user?.providerData.some((pd) => pd.providerId === 'password'));

  useEffect(() => {
    setDraftSteps(stepsText);
  }, [stepsText]);

  useEffect(() => {
    setSameAsLockChecked(state.parentLock.sameAsAccount);
  }, [state.parentLock.sameAsAccount]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = window.setInterval(() => {
      setCooldownSec(getLockoutRemainingSec());
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldownSec]);

  useEffect(() => {
    let active = true;
    spaceAudio.checkStudioTts().then((available) => {
      if (active) setStudioAvailable(available);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
      setSpeechSupported(false);
      setMatchedVoices([]);
      return;
    }
    const refresh = () => setMatchedVoices(getVoicesForLang(lang.code));
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    const t1 = window.setTimeout(refresh, 300);
    const t2 = window.setTimeout(refresh, 1000);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [lang.code]);

  useEffect(() => {
    if (eraseStep === 0) return;
    const t = window.setTimeout(() => setEraseStep(0), 10000);
    return () => window.clearTimeout(t);
  }, [eraseStep]);

  const handleCreateCustomMission = (e: React.FormEvent) => {
    e.preventDefault();
    const title = cmTitle.trim();
    const lines = cmSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!title) {
      setCmMsg('Please add a short mission title.');
      setCmIsErr(true);
      return;
    }
    if (lines.length === 0) {
      setCmMsg('Add at least one step (one step per line).');
      setCmIsErr(true);
      return;
    }
    const newMission: MissionPack = {
      id: `custom_${Date.now()}`,
      title,
      track: cmTrack,
      ageGroup: cmAge,
      category: cmCat,
      emoji: cmEmoji,
      xp: cmXp,
      growthFocus: 'Family custom mission',
      steps: lines.slice(0, 10),
      isCustom: true,
    };
    onAddCustomMission(newMission);
    setCmTitle('');
    setCmSteps('');
    setCmMsg(`Added "${title}" to your Missions list!`);
    setCmIsErr(false);
    window.setTimeout(() => setCmMsg(''), 3200);
  };

  const showAuthFeedback = (msg: string, isErr = false) => {
    setAuthMsg(msg);
    setAuthIsErr(isErr);
  };

  const showLockFeedback = (msg: string, isErr = false) => {
    setLockMsg(msg);
    setLockIsErr(isErr);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const remain = getLockoutRemainingSec();
    if (remain > 0) {
      setCooldownSec(remain);
      setUnlockMsg(`Please wait ${remain}s before trying again.`);
      return;
    }
    if (!unlockInput.trim()) return;
    const ok = await verifyPasscode(unlockInput, state.parentLock.hashHex, state.parentLock.saltHex);
    if (ok) {
      clearLockFailures();
      setUnlockInput('');
      setUnlockMsg('');
      onUnlock();
    } else {
      const rec = recordLockFailure();
      setCooldownSec(rec.lockoutSec);
      setUnlockMsg(
        rec.lockoutSec > 0
          ? `Too many tries. Please wait ${rec.lockoutSec}s or reset using your parent account below.`
          : `Incorrect passcode (${5 - Math.min(5, rec.fails)} tries left before a short pause).`
      );
    }
  };

  const handleRecoverWithGoogle = async () => {
    setAuthBusy(true);
    setUnlockMsg('');
    try {
      await signInWithGooglePopup();
      clearLockFailures();
      onUnlock();
      showLockFeedback('Verified with Google! You can now set a new passcode.');
    } catch (err) {
      setUnlockMsg(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSavePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePasscode(newCode);
    if (!check.ok) {
      showLockFeedback(check.error || 'Invalid passcode.', true);
      return;
    }
    if (newCode.trim() !== confirmCode.trim()) {
      showLockFeedback('Passcodes do not match.', true);
      return;
    }
    try {
      const { hashHex, saltHex } = await hashPasscode(newCode.trim());
      // If parent opted to align with account password and has Email/Password account, update it too
      if (sameAsLockChecked && user && hasPasswordProvider && currentPw) {
        await changeAccountPassword(user, currentPw, newCode.trim());
      }
      onUpdateLock({
        enabled: true,
        hashHex,
        saltHex,
        sameAsAccount: sameAsLockChecked && Boolean(user && hasPasswordProvider),
      });
      setNewCode('');
      setConfirmCode('');
      setCurrentPw('');
      showLockFeedback('Parental lock passcode saved securely (salted hash stored — never plain text).');
    } catch (err) {
      showLockFeedback(friendlyAuthError(err), true);
    }
  };

  const handleToggleLock = () => {
    if (!state.parentLock.hashHex) {
      showLockFeedback('Set a passcode below first to turn on the parental lock.', true);
      return;
    }
    onUpdateLock({ ...state.parentLock, enabled: !state.parentLock.enabled });
    showLockFeedback(!state.parentLock.enabled ? 'Parental lock turned ON.' : 'Parental lock turned OFF.');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg('');
    try {
      if (authMode === 'reset') {
        await resetEmailPassword(email);
        showAuthFeedback('Password reset email sent! Check your inbox (and spam folder).');
      } else if (authMode === 'signup') {
        await signUpEmail(email, password);
        showAuthFeedback('Account created! We also sent a verification email for extra security.');
      } else {
        await signInEmail(email, password);
        showAuthFeedback('Signed in! Your settings can now sync securely across devices.');
      }
      setPassword('');
    } catch (err) {
      showAuthFeedback(friendlyAuthError(err), true);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthMsg('');
    try {
      await signInWithGooglePopup();
      showAuthFeedback('Signed in with Google!');
    } catch (err) {
      showAuthFeedback(friendlyAuthError(err), true);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleChangeAccountPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (newAccountPw.length < 6) {
      showAuthFeedback('New password should be at least 6 characters.', true);
      return;
    }
    setAuthBusy(true);
    try {
      await changeAccountPassword(user, hasPasswordProvider ? currentPw : null, newAccountPw);
      if (sameAsLockChecked) {
        const check = validatePasscode(newAccountPw);
        if (check.ok) {
          const { hashHex, saltHex } = await hashPasscode(newAccountPw);
          onUpdateLock({
            enabled: true,
            hashHex,
            saltHex,
            sameAsAccount: true,
          });
        }
      }
      setCurrentPw('');
      setNewAccountPw('');
      showAuthFeedback(
        sameAsLockChecked
          ? 'Account password AND parental lock passcode updated securely!'
          : 'Account password updated securely!'
      );
    } catch (err) {
      showAuthFeedback(friendlyAuthError(err), true);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCloudSyncBtn = async () => {
    try {
      await onSyncCloud();
      setCloudFlash(true);
      window.setTimeout(() => setCloudFlash(false), 1800);
    } catch (err) {
      showAuthFeedback(friendlyAuthError(err), true);
    }
  };

  // === LOCKED GATE SCREEN ===
  if (state.parentLock.enabled && state.parentLock.hashHex && !isUnlocked) {
    return (
      <div className="w-full max-w-md mx-auto py-8 flex flex-col items-center gap-5 text-center">
        <div className="w-16 h-16 rounded-full bg-[#ffc060]/15 border border-[#ffc060]/55 flex items-center justify-center shadow-[0_10px_28px_rgba(255,192,96,0.18)] backdrop-blur-md">
          <Lock className="w-8 h-8 text-[#ffd07d]" />
        </div>
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold text-[#f4f1ff]">Parent Area Locked</h1>
          <p className="text-[16px] text-[#b9c0e6]">
            Enter your family passcode (letters or numbers) to open parent controls.
          </p>
        </div>

        <form
          onSubmit={handleUnlockSubmit}
          className="w-full glass-card p-5 flex flex-col gap-3"
        >
          <div className="relative">
            <input
              type={showUnlock ? 'text' : 'password'}
              value={unlockInput}
              onChange={(e) => setUnlockInput(e.target.value)}
              disabled={cooldownSec > 0}
              placeholder="Enter passcode"
              autoComplete="off"
              className="w-full min-h-[50px] rounded-2xl pl-4 pr-12 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[18px]"
            />
            <button
              type="button"
              onClick={() => setShowUnlock(!showUnlock)}
              aria-label={showUnlock ? 'Hide passcode' : 'Show passcode'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9c0e6] hover:text-[#f4f1ff] cursor-pointer"
            >
              {showUnlock ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {unlockMsg && <p className="text-[14px] text-[#ff9494]">{unlockMsg}</p>}
          <button
            type="submit"
            disabled={cooldownSec > 0}
            className="btn-primary min-h-[50px] text-[18px] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            <Unlock className="w-5 h-5" />
            <span>{cooldownSec > 0 ? `Wait ${cooldownSec}s` : 'Unlock Controls'}</span>
          </button>
        </form>

        <div className="w-full glass-card p-4 flex flex-col gap-2.5">
          <p className="text-[14px] text-[#b9c0e6]">Forgot your passcode?</p>
          <button
            type="button"
            onClick={handleRecoverWithGoogle}
            disabled={authBusy}
            className="btn-glass min-h-[44px] px-5 py-2 text-[15px] font-medium cursor-pointer"
          >
            Verify with Google to Reset Lock
          </button>
        </div>
      </div>
    );
  }

  const vsNames = (lang.vs_names || {}) as Partial<Record<VoiceStyleKey, string>>;
  const msNames = (lang.ms_names || {}) as Partial<Record<MusicStyleKey, string>>;
  const asNames = (lang.as_names || {}) as Partial<Record<AmbStyleKey, string>>;
  const chosenVoice = pickVoiceForLang(lang.code, state.audio);
  const isStudio = state.audio.voiceSource === 'studio';
  const pwStrength = scorePasswordStrength(newAccountPw || password);

  const handleSaveSteps = () => {
    const lines = draftSteps.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!lines.length) return;
    onSaveSteps(lines);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 text-start">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-[#f4f1ff]">{tr(lang, 'p_h')}</h1>
        {state.parentLock.enabled && state.parentLock.hashHex && (
          <button
            type="button"
            onClick={onLockNow}
            className="btn-glass-amber flex items-center gap-2 min-h-[44px] px-5 py-2 font-semibold text-[15px] cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Lock Controls Now</span>
          </button>
        )}
      </div>

      {/* ROW 1: Parental Lock & Parent Account Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Parental Lock Passcode */}
        <div className="glass-card p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-[#ffd07d] flex items-center gap-2">
              <KeyRound className="w-5 h-5" />
              <span>Parental Passcode Lock</span>
            </h2>
            <button
              type="button"
              onClick={handleToggleLock}
              className={`min-h-[38px] px-4 py-1 text-[13px] font-semibold cursor-pointer ${
                state.parentLock.enabled ? 'btn-glass-active' : 'btn-glass text-[#b9c0e6]'
              }`}
            >
              {state.parentLock.enabled ? 'Lock: ON' : 'Lock: OFF'}
            </button>
          </div>
          <p className="text-[14px] text-[#b9c0e6] leading-snug">
            Use any family-friendly letters, numbers, or symbols (4–24 chars). Only a salted PBKDF2 hash is saved—never plain text.
          </p>

          <form onSubmit={handleSavePasscode} className="flex flex-col gap-2.5">
            <div className="relative">
              <input
                type={showNewCode ? 'text' : 'password'}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="New passcode (e.g. Star2026)"
                autoComplete="new-password"
                className="w-full min-h-[46px] rounded-2xl pl-4 pr-11 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[16px]"
              />
              <button
                type="button"
                onClick={() => setShowNewCode(!showNewCode)}
                aria-label="Toggle passcode visibility"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9c0e6] cursor-pointer"
              >
                {showNewCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <input
              type={showNewCode ? 'text' : 'password'}
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value)}
              placeholder="Confirm passcode"
              autoComplete="new-password"
              className="w-full min-h-[46px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[16px]"
            />
            {user && hasPasswordProvider && (
              <label className="flex items-center gap-2.5 text-[14px] text-[#d5dcf7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsLockChecked}
                  onChange={(e) => setSameAsLockChecked(e.target.checked)}
                  className="w-5 h-5 accent-[#6ff0b4]"
                />
                <span>Also make my parent account password match this passcode</span>
              </label>
            )}
            {sameAsLockChecked && user && hasPasswordProvider && (
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Current account password (required for security)"
                className="w-full min-h-[44px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[15px]"
              />
            )}
            {lockMsg && (
              <p className={`text-[13px] ${lockIsErr ? 'text-[#ff9494]' : 'text-[#6ff0b4]'}`}>{lockMsg}</p>
            )}
            <button
              type="submit"
              className="btn-primary self-start min-h-[44px] px-6 py-2 text-[15px] cursor-pointer"
            >
              {state.parentLock.hashHex ? 'Update Passcode' : 'Set & Enable Lock'}
            </button>
          </form>
        </div>

        {/* Parent Account Sign-In & Password Reset */}
        <div className="glass-card p-5 flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-[#ffd07d] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            <span>Parent Account & Reset</span>
          </h2>

          {user ? (
            <div className="flex flex-col gap-3">
              <div className="bg-[#16204c]/55 border border-white/10 rounded-2xl p-3.5 space-y-1">
                <div className="text-[15px] font-semibold text-[#f4f1ff] break-all">{user.email || 'Signed in'}</div>
                <div className="text-[13px] text-[#6ff0b4]">
                  {user.emailVerified ? '✓ Email verified' : 'Email not verified yet'}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCloudSyncBtn}
                  className="btn-glass-active flex items-center gap-2 min-h-[42px] px-5 py-2 text-[14px] font-semibold cursor-pointer"
                >
                  <Cloud className="w-4 h-4" />
                  <span>{cloudFlash ? 'Synced!' : 'Sync Settings to Cloud'}</span>
                </button>
                {!user.emailVerified && user.email && (
                  <button
                    type="button"
                    onClick={async () => {
                      await resendVerification(user);
                      showAuthFeedback('Verification email sent!');
                    }}
                    className="btn-glass min-h-[42px] px-4 py-2 text-[14px] cursor-pointer"
                  >
                    Verify Email
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await signOutAccount();
                    showAuthFeedback('Signed out.');
                  }}
                  className="btn-glass flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-[14px] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>

              <form onSubmit={handleChangeAccountPassword} className="pt-2 border-t border-white/10 flex flex-col gap-2">
                <p className="text-[14px] font-medium text-[#f4f1ff]">Change / Reset Account Password</p>
                {hasPasswordProvider && (
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Current password"
                    className="w-full min-h-[42px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[14px]"
                  />
                )}
                <input
                  type="password"
                  value={newAccountPw}
                  onChange={(e) => setNewAccountPw(e.target.value)}
                  placeholder="New password"
                  className="w-full min-h-[42px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[14px]"
                />
                {newAccountPw && (
                  <p className="text-[12px]" style={{ color: pwStrength.color }}>
                    Strength: {pwStrength.label}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-primary self-start min-h-[40px] px-5 py-1.5 text-[14px] cursor-pointer"
                >
                  Save New Password
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="segmented-track flex gap-1">
                {(['signin', 'signup', 'reset'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setAuthMsg('');
                    }}
                    className={`flex-1 min-h-[38px] rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
                      authMode === mode
                        ? 'btn-primary !shadow-none'
                        : 'text-[#c3caeb] hover:text-white'
                    }`}
                  >
                    {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Parent email"
                  autoComplete="email"
                  className="w-full min-h-[44px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[15px]"
                />
                {authMode !== 'reset' && (
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full min-h-[44px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[15px]"
                  />
                )}
                {authMode === 'signup' && password && (
                  <p className="text-[12px]" style={{ color: pwStrength.color }}>
                    Strength: {pwStrength.label}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-primary min-h-[44px] text-[15px] cursor-pointer"
                >
                  {authMode === 'signin'
                    ? 'Sign In with Email'
                    : authMode === 'signup'
                      ? 'Create Parent Account'
                      : 'Send Reset Email'}
                </button>
              </form>

              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleSignIn}
                className="btn-glass min-h-[44px] text-[15px] font-medium cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          )}

          {authMsg && (
            <p className={`text-[13px] leading-snug ${authIsErr ? 'text-[#ff9494]' : 'text-[#6ff0b4]'}`}>{authMsg}</p>
          )}
        </div>
      </div>

      {/* ROW 2: Accessibility & Inclusive Controls (4 Clean Professional Groups) */}
      <div className="glass-card p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="space-y-0.5">
            <h2 className="text-xl font-semibold text-[#ffc060] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span>Accessibility & Inclusive Controls</span>
            </h2>
            <p className="text-[14px] text-[#b9c0e6]">
              Designed for motor, vision, cognitive, speech, hearing, and sensory comfort.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label className="flex items-center gap-2.5 bg-[#6ff0b4]/12 border border-[#6ff0b4]/45 rounded-full px-4 py-2 cursor-pointer min-h-[44px]">
              <span className="text-[14px] font-semibold text-[#7cf5be] whitespace-nowrap">Seizure-Safe Mode</span>
              <input
                type="checkbox"
                checked={state.accessibility.seizureSafe}
                onChange={(e) => {
                  const on = e.target.checked;
                  onUpdateAccessibility({ seizureSafe: on, ...(on ? { vestibularSafe: true } : {}) });
                  if (on) {
                    onUpdateSensory({ flash: false, sky: false, constAnim: false, dwight: false });
                  }
                }}
                className="w-5 h-5 accent-[#6ff0b4] cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                onUpdateAccessibility({
                  seizureSafe: false,
                  colorBlindMode: 'none',
                  highContrast: false,
                  textScale: 'normal',
                  dyslexiaFont: false,
                  boldOutlines: false,
                  shapeLabels: false,
                  captions: false,
                  visualAlerts: false,
                  monoClearSpeech: false,
                  haptics: false,
                  visualOnly: false,
                  noHoldMode: false,
                  largeTargets: false,
                  leftHanded: false,
                  tapGuard: false,
                  warmTint: false,
                  solidCards: false,
                  readingFocus: false,
                  lowClutter: false,
                  autoReadSteps: false,
                  pictureFirst: false,
                  manualNext: false,
                  captionSize: 'normal',
                  captionPos: 'bottom',
                  vestibularSafe: false,
                });
                onUpdateSensory({ dwight: true, sky: true, constAnim: true, flash: true, starsBg: true });
              }}
              className="btn-glass px-3.5 py-2 min-h-[44px] text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-[#ffd07d]" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Group 1: Motor & Mobility */}
          <div className="bg-[#0d1433]/65 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start gap-3 pb-2 border-b border-white/8">
              <div className="w-9 h-9 rounded-xl bg-[#ffc060]/15 border border-[#ffc060]/30 flex items-center justify-center shrink-0">
                <Hand className="w-4 h-4 text-[#ffd07d]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#f5f3ff] leading-snug">Motor & Mobility</h3>
                <p className="text-[12px] text-[#9aa5d4] leading-snug">
                  Easier tapping for tremors, limited reach, or one-handed use.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Single-tap / No-hold mode</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Complete steps with one tap instead of pressing and holding.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.noHoldMode}
                  onChange={(e) => onUpdateAccessibility({ noHoldMode: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Extra-large buttons & spacing</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Taller buttons and larger checkboxes across every screen.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.largeTargets}
                  onChange={(e) => onUpdateAccessibility({ largeTargets: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Left-handed layout</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Flips Star Finder zoom controls to the left side.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.leftHanded}
                  onChange={(e) => onUpdateAccessibility({ leftHanded: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Accidental-tap shield</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Ignores rapid double-taps caused by shaky hands.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.tapGuard}
                  onChange={(e) => onUpdateAccessibility({ tapGuard: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Group 2: Cognitive, Autism & Speech / AAC */}
          <div className="bg-[#0d1433]/65 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start gap-3 pb-2 border-b border-white/8">
              <div className="w-9 h-9 rounded-xl bg-[#a78bfa]/15 border border-[#a78bfa]/35 flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4 text-[#c4b5fd]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#f5f3ff] leading-snug">Cognitive, Autism & Speech / AAC</h3>
                <p className="text-[12px] text-[#9aa5d4] leading-snug">
                  Calm pacing, fewer distractions, and visual-first guidance.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Ultra-simple / Low-clutter</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Hides extra hints and timers for calm, focused steps.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.lowClutter}
                  onChange={(e) => onUpdateAccessibility({ lowClutter: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Auto-read every step</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Speaks each mission step aloud automatically.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.autoReadSteps}
                  onChange={(e) => onUpdateAccessibility({ autoReadSteps: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Picture-first layout</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Oversized step icons with minimal extra text.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.pictureFirst}
                  onChange={(e) => onUpdateAccessibility({ pictureFirst: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Manual “Next” pace</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Waits until you tap Next Step instead of auto-advancing.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.manualNext}
                  onChange={(e) => onUpdateAccessibility({ manualNext: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Group 3: Vision, Color & Light */}
          <div className="bg-[#0d1433]/65 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start gap-3 pb-2 border-b border-white/8">
              <div className="w-9 h-9 rounded-xl bg-[#7fd4ff]/15 border border-[#7fd4ff]/30 flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4 text-[#7fd4ff]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#f5f3ff] leading-snug">Vision, Color & Light</h3>
                <p className="text-[12px] text-[#9aa5d4] leading-snug">
                  Support for low vision, colorblindness, dyslexia, and glare sensitivity.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-medium text-[#b9c0e6]" htmlFor="cb-mode">Colorblind filter</label>
                <select
                  id="cb-mode"
                  value={state.accessibility.colorBlindMode}
                  onChange={(e) => onUpdateAccessibility({ colorBlindMode: e.target.value as ColorBlindMode })}
                  className="select-glass w-full min-h-[42px] px-3.5 text-[14px] cursor-pointer"
                >
                  <option value="none">Standard colors</option>
                  <option value="protanopia">Protanopia (Red-Weak)</option>
                  <option value="deuteranopia">Deuteranopia (Green-Weak)</option>
                  <option value="tritanopia">Tritanopia (Blue-Yellow)</option>
                  <option value="achromatopsia">Monochrome (Grayscale)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-medium text-[#b9c0e6]" htmlFor="text-scale">Text size</label>
                <select
                  id="text-scale"
                  value={state.accessibility.textScale}
                  onChange={(e) => onUpdateAccessibility({ textScale: e.target.value as TextScale })}
                  className="select-glass w-full min-h-[42px] px-3.5 text-[14px] cursor-pointer"
                >
                  <option value="normal">Normal (100%)</option>
                  <option value="large">Large (112%)</option>
                  <option value="xlarge">Extra Large (124%)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Warm amber anti-glare tint</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Softens blue light for migraines or evening routines.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.warmTint}
                  onChange={(e) => onUpdateAccessibility({ warmTint: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Solid cards (no blur)</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Crisp opaque panels for clearer reading and older phones.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.solidCards}
                  onChange={(e) => onUpdateAccessibility({ solidCards: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Reading focus spotlight</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Highlights the current step card to reduce visual strain.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.readingFocus}
                  onChange={(e) => onUpdateAccessibility({ readingFocus: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">High contrast mode</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Pure black background with crisp white outlines.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.highContrast}
                  onChange={(e) => onUpdateAccessibility({ highContrast: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Dyslexia-friendly spacing</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Clearer sans font with wider letter and line spacing.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.dyslexiaFont}
                  onChange={(e) => onUpdateAccessibility({ dyslexiaFont: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center justify-between gap-2.5 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[14px] transition-colors">
                  <span className="font-medium text-[#f5f3ff]">Bold button outlines</span>
                  <input
                    type="checkbox"
                    checked={state.accessibility.boldOutlines}
                    onChange={(e) => onUpdateAccessibility({ boldOutlines: e.target.checked })}
                    className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2.5 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[14px] transition-colors">
                  <span className="font-medium text-[#f5f3ff]">Shape & border cues</span>
                  <input
                    type="checkbox"
                    checked={state.accessibility.shapeLabels}
                    onChange={(e) => onUpdateAccessibility({ shapeLabels: e.target.checked })}
                    className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Group 4: Hearing, Seizure & Motion */}
          <div className="bg-[#0d1433]/65 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start gap-3 pb-2 border-b border-white/8">
              <div className="w-9 h-9 rounded-xl bg-[#ff99c8]/15 border border-[#ff99c8]/30 flex items-center justify-center shrink-0">
                <Ear className="w-4 h-4 text-[#ff99c8]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#f5f3ff] leading-snug">Hearing, Seizure & Motion</h3>
                <p className="text-[12px] text-[#9aa5d4] leading-snug">
                  Captions, visual sound alerts, and stillness for motion sensitivity.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Vestibular / motion-sickness freeze</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Stops all animations, sliding, and background drift.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.vestibularSafe}
                  onChange={(e) => onUpdateAccessibility({ vestibularSafe: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Live sound & speech captions</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Shows spoken words and sound cues as readable text.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.captions}
                  onChange={(e) => onUpdateAccessibility({ captions: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-0.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] font-medium text-[#b9c0e6]" htmlFor="caption-size">Caption size</label>
                  <select
                    id="caption-size"
                    value={state.accessibility.captionSize}
                    onChange={(e) => onUpdateAccessibility({ captionSize: e.target.value as CaptionSize })}
                    className="select-glass w-full min-h-[42px] px-3.5 text-[14px] cursor-pointer"
                  >
                    <option value="normal">Normal</option>
                    <option value="large">Large</option>
                    <option value="xlarge">Extra Large</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[12px] font-medium text-[#b9c0e6]" htmlFor="caption-pos">Caption position</label>
                  <select
                    id="caption-pos"
                    value={state.accessibility.captionPos}
                    onChange={(e) => onUpdateAccessibility({ captionPos: e.target.value as CaptionPosition })}
                    className="select-glass w-full min-h-[42px] px-3.5 text-[14px] cursor-pointer"
                  >
                    <option value="bottom">Bottom</option>
                    <option value="top">Top</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Gentle border alert glow</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Soft screen-edge pulse when sound cues play.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.visualAlerts}
                  onChange={(e) => onUpdateAccessibility({ visualAlerts: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[#f5f3ff]">Clear-speech slower pace</div>
                  <div className="text-[12px] text-[#9aa5d4] leading-snug">Slightly slower, crisp voice narration.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.accessibility.monoClearSpeech}
                  onChange={(e) => onUpdateAccessibility({ monoClearSpeech: e.target.checked })}
                  className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center justify-between gap-2.5 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[14px] transition-colors">
                  <span className="font-medium text-[#f5f3ff]">Haptic vibration cues</span>
                  <input
                    type="checkbox"
                    checked={state.accessibility.haptics}
                    onChange={(e) => onUpdateAccessibility({ haptics: e.target.checked })}
                    className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2.5 bg-[#16204c]/55 hover:bg-[#1b275c]/65 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[14px] transition-colors">
                  <span className="font-medium text-[#f5f3ff]">Visual-only (silent)</span>
                  <input
                    type="checkbox"
                    checked={state.accessibility.visualOnly}
                    onChange={(e) => {
                      const v = e.target.checked;
                      onUpdateAccessibility({ visualOnly: v, captions: v ? true : state.accessibility.captions });
                      if (v) onUpdateAudio({ muted: true });
                    }}
                    className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Fine-Grained Motion & Sensory Strip */}
        <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
          <h3 className="text-[14px] font-semibold text-[#c3caeb] uppercase tracking-wider">
            {tr(lang, 's_sens')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[13px]">
              <span className="leading-snug">{p(tr(lang, 's_mvd'))}</span>
              <input
                type="checkbox"
                checked={state.sensory.dwight && !state.accessibility.seizureSafe && !state.accessibility.vestibularSafe}
                disabled={state.accessibility.seizureSafe || state.accessibility.vestibularSafe}
                onChange={(e) => onUpdateSensory({ dwight: e.target.checked })}
                className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[13px]">
              <span className="leading-snug">{tr(lang, 's_mvs')}</span>
              <input
                type="checkbox"
                checked={state.sensory.sky && !state.accessibility.seizureSafe && !state.accessibility.vestibularSafe}
                disabled={state.accessibility.seizureSafe || state.accessibility.vestibularSafe}
                onChange={(e) => onUpdateSensory({ sky: e.target.checked })}
                className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[13px]">
              <span className="leading-snug">{tr(lang, 's_mvc')}</span>
              <input
                type="checkbox"
                checked={state.sensory.constAnim && !state.accessibility.seizureSafe && !state.accessibility.vestibularSafe}
                disabled={state.accessibility.seizureSafe || state.accessibility.vestibularSafe}
                onChange={(e) => onUpdateSensory({ constAnim: e.target.checked })}
                className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[13px]">
              <span className="leading-snug">{tr(lang, 's_mvf')}</span>
              <input
                type="checkbox"
                checked={state.sensory.flash && !state.accessibility.seizureSafe && !state.accessibility.vestibularSafe}
                disabled={state.accessibility.seizureSafe || state.accessibility.vestibularSafe}
                onChange={(e) => onUpdateSensory({ flash: e.target.checked })}
                className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/8 rounded-xl px-3.5 py-2.5 cursor-pointer text-[13px]">
              <span className="leading-snug">{tr(lang, 'r_th')}</span>
              <input
                type="checkbox"
                checked={state.sensory.starsBg}
                onChange={(e) => onUpdateSensory({ starsBg: e.target.checked })}
                className="w-5 h-5 accent-[#6ff0b4] shrink-0 cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {/* ROW 3: Buddy + Routine + Voices + Calming Audio */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="glass-card p-5 flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-[#ffd07d]">Space Buddy & PC Controls</h2>
          <MascotStylePicker
            compact
            mascotId={state.mascotId}
            novaColor={state.novaColor}
            meteorType={state.meteorType}
            meteorColor={state.meteorColor}
            crewAccent={state.crewAccent}
            onChangeMascot={onChangeMascot}
            onChangeNovaColor={onChangeNovaColor}
            onChangeMeteorType={onChangeMeteorType}
            onChangeMeteorColor={onChangeMeteorColor}
            onChangeCrewAccent={onChangeCrewAccent}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-[#b9c0e6]">App Age Portion</span>
            <div className="segmented-track flex gap-1.5">
              <button
                type="button"
                onClick={() => onChangeTrack('3-8')}
                className={`flex-1 min-h-[42px] rounded-full font-semibold text-[14px] cursor-pointer transition-colors ${
                  state.ageTrack === '3-8'
                    ? 'btn-primary !shadow-none'
                    : 'text-[#c3caeb] hover:text-white'
                }`}
              >
                Ages 3–8 (Explorers)
              </button>
              <button
                type="button"
                onClick={() => onChangeTrack('9-16')}
                className={`flex-1 min-h-[42px] rounded-full font-semibold text-[14px] cursor-pointer transition-colors ${
                  state.ageTrack === '9-16'
                    ? 'btn-mint !shadow-none'
                    : 'text-[#c3caeb] hover:text-white'
                }`}
              >
                Ages 9–16 (Cosmic Crew)
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-3 cursor-pointer text-[15px]">
            <span>PC Hover Draw (no click needed)</span>
            <input
              type="checkbox"
              checked={state.hoverDraw}
              onChange={(e) => onToggleHoverDraw(e.target.checked)}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>
          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-3 cursor-pointer text-[15px]">
            <span>PC Hover Pan Night Sky (no click needed)</span>
            <input
              type="checkbox"
              checked={state.hoverPanSky}
              onChange={(e) => onToggleHoverPan(e.target.checked)}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>

          <div className="pt-3 mt-1 border-t border-white/10 flex flex-col gap-2.5">
            <h2 className="text-xl font-semibold text-[#ffd07d]">{tr(lang, 's_rout')}</h2>
            <p className="text-[14px] text-[#b9c0e6]">{tr(lang, 'steps_p')}</p>
            <textarea
              value={draftSteps}
              onChange={(e) => setDraftSteps(e.target.value)}
              rows={4}
              className="w-full rounded-2xl p-3.5 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[15px]"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSaveSteps}
                className="btn-primary flex items-center gap-2 px-5 py-2 min-h-[44px] text-[15px] cursor-pointer"
              >
                {savedFlash && <Check className="w-4 h-4" />}
                <span>{savedFlash ? tr(lang, 'saved') : tr(lang, 'save')}</span>
              </button>
              <button
                type="button"
                onClick={onRedraw}
                className="btn-glass flex items-center gap-2 px-5 py-2 min-h-[44px] text-[15px] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{p(tr(lang, 'redraw'))}</span>
              </button>
            </div>
          </div>

          <div className="pt-3 mt-1 border-t border-white/10 flex flex-col gap-2.5">
            <h2 className="text-xl font-semibold text-[#ffd07d]">{tr(lang, 's_data')}</h2>
            <p className="text-[14px] text-[#f4f1ff] tabular-nums">
              {fmt(
                tr(lang, 'stats'),
                state.stats.missionsCompleted,
                state.stats.stepsCompleted,
                state.stats.factsHeard,
                state.stats.exploredConstellations.length
              )}
            </p>
            {eraseStep === 0 && (
              <button
                type="button"
                onClick={() => setEraseStep(1)}
                className="btn-danger self-start flex items-center gap-2 px-5 py-2 min-h-[44px] text-[14px] font-medium cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{tr(lang, 's_erase')}</span>
              </button>
            )}
            {eraseStep === 1 && (
              <div className="rounded-3xl bg-[#3d121a]/75 border border-[#ff9494]/65 p-4 flex flex-col gap-2.5 backdrop-blur-md">
                <p className="text-[14px] text-[#ffdada] leading-snug font-medium">
                  Step 1 of 2: Are you sure? This will erase your character drawing, earned stars, custom family missions, and saved settings.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEraseStep(2)}
                    className="btn-danger flex items-center gap-1.5 px-5 py-2 min-h-[42px] text-[14px] font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Yes, continue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEraseStep(0)}
                    className="btn-glass px-5 py-2 min-h-[42px] text-[14px] cursor-pointer"
                  >
                    {tr(lang, 's_cancel')}
                  </button>
                </div>
              </div>
            )}
            {eraseStep === 2 && (
              <div className="rounded-3xl bg-[#54111c]/85 border border-[#ff6464]/80 p-4 flex flex-col gap-2.5 backdrop-blur-md">
                <p className="text-[14px] text-[#fff0f0] leading-snug font-semibold">
                  Step 2 of 2 (Final check): This permanently resets everything on this device and cannot be undone.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEraseStep(0);
                      spaceAudio.cancelSpeech();
                      onEraseAll();
                    }}
                    className="flex items-center gap-1.5 px-5 py-2 min-h-[42px] rounded-full bg-gradient-to-b from-[#ff7070] to-[#d9363e] text-white text-[14px] font-semibold shadow-[0_8px_20px_rgba(255,80,80,0.35)] cursor-pointer hover:brightness-105"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Permanently Erase All</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEraseStep(0)}
                    className="btn-glass px-5 py-2 min-h-[42px] text-[14px] cursor-pointer"
                  >
                    Keep My Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card p-5 flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-[#ffd07d]">{tr(lang, 's_aud')}</h2>
          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-2.5 cursor-pointer text-[16px]">
            <span>{tr(lang, 'r_so')}</span>
            <input
              type="checkbox"
              checked={state.audio.muted}
              onChange={(e) => onUpdateAudio({ muted: e.target.checked })}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>
          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-2.5 cursor-pointer text-[16px]">
            <span>{p(tr(lang, 's_nar'))}</span>
            <input
              type="checkbox"
              checked={state.audio.narration}
              onChange={(e) => onUpdateAudio({ narration: e.target.checked })}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>

          <div className="flex flex-col gap-2.5 bg-[#16204c]/55 border border-white/10 rounded-3xl p-4">
            <div className="segmented-track flex items-center gap-1">
              {(['studio', 'device'] as VoiceSource[]).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => onUpdateAudio({ voiceSource: src })}
                  className={`flex-1 min-h-[38px] px-3 py-1 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
                    state.audio.voiceSource === src
                      ? 'btn-primary !shadow-none'
                      : 'text-[#c3caeb] hover:text-white'
                  }`}
                >
                  {src === 'studio' ? 'Free Studio Voices (All 20 langs)' : 'Device Voices'}
                </button>
              ))}
            </div>

            {isStudio ? (
              <>
                <select
                  aria-label="Narrator voice"
                  value={state.audio.studioVoice}
                  onChange={(e) => onUpdateAudio({ studioVoice: e.target.value as StudioVoiceKey })}
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  {STUDIO_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} — {v.desc}
                    </option>
                  ))}
                </select>
                <p className="text-[12px] text-[#7cf5be] leading-snug">
                  {studioAvailable === false
                    ? 'Studio voices temporarily offline — automatically using matching device voice.'
                    : 'All 5 studio voices speak all 20 languages for free, with automatic retry & instant replay cache.'}
                </p>
              </>
            ) : (
              <>
                <select
                  disabled={!speechSupported || matchedVoices.length === 0}
                  value={chosenVoice?.voiceURI || ''}
                  onChange={(e) =>
                    onUpdateAudio({ voices: { ...state.audio.voices, [lang.code]: e.target.value } })
                  }
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  {matchedVoices.length === 0 ? (
                    <option value="">No local voice for {lang.n} — switch to Studio Voices!</option>
                  ) : (
                    matchedVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))
                  )}
                </select>
              </>
            )}

            <select
              aria-label="Voice style"
              value={state.audio.voiceStyle}
              onChange={(e) => onUpdateAudio({ voiceStyle: e.target.value as VoiceStyleKey })}
              className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
            >
              {(Object.keys(VOICE_STYLES) as VoiceStyleKey[]).map((k) => (
                <option key={k} value={k}>
                  {p(vsNames[k] || VOICE_STYLES[k].label)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onTestVoice}
              className="btn-glass self-start flex items-center gap-2 px-5 py-2 min-h-[42px] text-[14px] cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#ffd07d]" />
              <span>{p(tr(lang, 's_vtest'))}</span>
            </button>
          </div>

          <div className="flex flex-col gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between text-[13px] text-[#c8cfee]">
              <label htmlFor="vol-voice">{tr(lang, 's_nvol') || 'Voice volume'}</label>
              <span className="tabular-nums font-semibold text-[#f4f1ff]">{Math.round(state.audio.voiceVol * 100)}%</span>
            </div>
            <input
              id="vol-voice"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={state.audio.voiceVol}
              onChange={(e) => onUpdateAudio({ voiceVol: Number(e.target.value) })}
              className="w-full accent-[#6ff0b4] cursor-pointer"
            />
          </div>

          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-2.5 cursor-pointer text-[15px]">
            <span>{tr(lang, 's_sfx')}</span>
            <input
              type="checkbox"
              checked={state.audio.sfx}
              onChange={(e) => {
                const on = e.target.checked;
                onUpdateAudio(on && state.audio.muted ? { sfx: true, muted: false } : { sfx: on });
                if (on) spaceAudio.unlock();
              }}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>
          <div className="flex flex-col gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between text-[13px] text-[#c8cfee]">
              <label htmlFor="vol-sfx">{tr(lang, 's_svol') || 'Effects volume'}</label>
              <span className="tabular-nums font-semibold text-[#f4f1ff]">{Math.round(state.audio.sfxVol * 100)}%</span>
            </div>
            <input
              id="vol-sfx"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={state.audio.sfxVol}
              onChange={(e) => onUpdateAudio({ sfxVol: Number(e.target.value) })}
              className="w-full accent-[#6ff0b4] cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (state.audio.muted || !state.audio.sfx) {
                onUpdateAudio({ muted: false, sfx: true });
              }
              spaceAudio.unlock();
              onTestSfx();
            }}
            className="btn-glass self-start flex items-center gap-2 px-5 py-2 min-h-[40px] text-[14px] cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#ffd07d]" />
            <span>{tr(lang, 's_stest')}</span>
          </button>

          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-2.5 cursor-pointer text-[15px]">
            <span>{tr(lang, 's_mus')}</span>
            <input
              type="checkbox"
              checked={state.audio.music}
              onChange={(e) => {
                const on = e.target.checked;
                const nextAudio = on && state.audio.muted ? { ...state.audio, music: true, muted: false } : { ...state.audio, music: on };
                onUpdateAudio(on && state.audio.muted ? { music: true, muted: false } : { music: on });
                if (on) spaceAudio.previewMusic(nextAudio);
              }}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>
          <select
            aria-label="Music style"
            value={state.audio.musicStyle}
            onChange={(e) => {
              const musicStyle = e.target.value as MusicStyleKey;
              onUpdateAudio({ musicStyle });
              if (state.audio.music && !state.audio.muted) {
                spaceAudio.previewMusic({ ...state.audio, musicStyle });
              }
            }}
            className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
          >
            {MUSIC_STYLES.map((m) => (
              <option key={m.id} value={m.id}>
                {msNames[m.id] || m.label}
              </option>
            ))}
          </select>
          <div className="flex flex-col gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between text-[13px] text-[#c8cfee]">
              <label htmlFor="vol-music">{tr(lang, 's_mvol') || 'Music & ambient volume'}</label>
              <span className="tabular-nums font-semibold text-[#f4f1ff]">{Math.round(state.audio.musicVol * 100)}%</span>
            </div>
            <input
              id="vol-music"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={state.audio.musicVol}
              onChange={(e) => onUpdateAudio({ musicVol: Number(e.target.value) })}
              className="w-full accent-[#6ff0b4] cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const nextAudio: AudioSettings = { ...state.audio, muted: false, music: true };
              onUpdateAudio({ muted: false, music: true });
              spaceAudio.previewMusic(nextAudio);
            }}
            className="btn-glass-active self-start flex items-center gap-2 px-5 py-2 min-h-[40px] text-[14px] font-medium cursor-pointer"
          >
            <Music className="w-4 h-4 text-[#7cf5be]" />
            <span>{state.audio.music && !state.audio.muted ? 'Replay Calm Music' : 'Play Calm Music'}</span>
          </button>

          <label className="flex items-center justify-between gap-2 bg-[#16204c]/55 border border-white/10 rounded-2xl px-4 py-2.5 cursor-pointer text-[15px]">
            <span>{tr(lang, 'r_hum')}</span>
            <input
              type="checkbox"
              checked={state.audio.hum}
              onChange={(e) => {
                const on = e.target.checked;
                onUpdateAudio(on && state.audio.muted ? { hum: true, muted: false } : { hum: on });
                if (on) spaceAudio.unlock();
              }}
              className="w-5 h-5 accent-[#6ff0b4]"
            />
          </label>
          <select
            aria-label="Ambient soundscape"
            value={state.audio.ambStyle}
            onChange={(e) => {
              const ambStyle = e.target.value as AmbStyleKey;
              onUpdateAudio({ ambStyle });
              if (state.audio.hum && !state.audio.muted) spaceAudio.unlock();
            }}
            className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
          >
            {AMB_STYLES.map((a) => (
              <option key={a.id} value={a.id}>
                {asNames[a.id] || a.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ROW 4: Custom Family Missions Creator */}
      <div className="glass-card p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#ffd07d] flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>Create Custom Family Mission</span>
          </h2>
          <p className="text-[14px] text-[#b9c0e6]">
            Add your own household chores, study checklists, or calming routines — they appear right inside the Missions deck with a Family badge.
          </p>
        </div>

        <form onSubmit={handleCreateCustomMission} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={cmTitle}
              onChange={(e) => setCmTitle(e.target.value)}
              placeholder="Mission title (e.g. Feed the Dog)"
              maxLength={60}
              className="w-full min-h-[44px] rounded-2xl px-4 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[15px]"
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#b9c0e6]" htmlFor="cm-track">Age Track</label>
                <select
                  id="cm-track"
                  value={cmTrack}
                  onChange={(e) => {
                    const nextTrk = e.target.value as AgeTrack;
                    setCmTrack(nextTrk);
                    const ages = getAgesForTrack(nextTrk);
                    setCmAge(ages[0].id);
                  }}
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  <option value="3-8">Ages 3–8 · Explorers</option>
                  <option value="9-16">Ages 9–16 · Cosmic Crew</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#b9c0e6]" htmlFor="cm-age">Age Group</label>
                <select
                  id="cm-age"
                  value={cmAge}
                  onChange={(e) => setCmAge(e.target.value as AgeGroup)}
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  {getAgesForTrack(cmTrack).map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#b9c0e6]" htmlFor="cm-cat">Category</label>
                <select
                  id="cm-cat"
                  value={cmCat}
                  onChange={(e) => setCmCat(e.target.value as MissionCategory)}
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  {MISSION_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {cmTrack === '9-16' ? c.label916 : c.label38}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-[#b9c0e6]" htmlFor="cm-xp">Star Reward</label>
                <select
                  id="cm-xp"
                  value={cmXp}
                  onChange={(e) => setCmXp(Number(e.target.value))}
                  className="select-glass w-full min-h-[42px] px-4 text-[14px] cursor-pointer"
                >
                  {[10, 15, 20, 25, 30].map((xp) => (
                    <option key={xp} value={xp}>
                      +{xp} stars
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] text-[#b9c0e6]">Pick Icon</span>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_MISSION_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setCmEmoji(em)}
                    aria-label={`Use ${em} icon`}
                    className={`w-10 h-10 !p-0 rounded-full text-[20px] flex items-center justify-center cursor-pointer ${
                      cmEmoji === em ? 'btn-glass-amber' : 'btn-glass'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <label className="text-[12px] text-[#b9c0e6]" htmlFor="cm-steps">
              Steps (one step per line)
            </label>
            <textarea
              id="cm-steps"
              value={cmSteps}
              onChange={(e) => setCmSteps(e.target.value)}
              rows={5}
              placeholder={'Fill the water bowl\nScoop breakfast into the dish\nGive a gentle pat'}
              className="w-full rounded-2xl p-3.5 bg-[#070b1c]/60 border border-white/18 text-[#f4f1ff] text-[14px] flex-1"
            />
            {cmMsg && (
              <p className={`text-[13px] ${cmIsErr ? 'text-[#ff9494]' : 'text-[#6ff0b4]'}`}>{cmMsg}</p>
            )}
            <button
              type="submit"
              className="btn-primary self-start flex items-center gap-2 min-h-[44px] px-6 py-2 text-[15px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Family Mission</span>
            </button>
          </div>
        </form>

        {state.customMissions.length > 0 && (
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <span className="text-[14px] font-semibold text-[#f4f1ff]">
              Saved Family Missions ({state.customMissions.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.customMissions.map((m) => (
                <div
                  key={m.id}
                  className="choice-card flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0" aria-hidden="true">{m.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#f4f1ff] truncate">{m.title}</div>
                      <div className="text-[11px] text-[#b9c0e6]">
                        Ages {m.track} · {m.steps.length} steps · +{m.xp}⭐
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomMission(m.id)}
                    aria-label={`Delete ${m.title}`}
                    className="btn-danger p-2 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* OWNER-ONLY: Private App User Counts (strictly hidden for all other users) */}
      <OwnerAnalyticsCard user={user} />

      {/* ROW 5: Parent-Only Feedback & Comments */}
      <FamilyFeedbackCard user={user} />

      {/* ROW 6: Share App Link (Parent-only) */}
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <h2 className="text-lg font-semibold text-[#ffd07d]">Share Starlight Routine</h2>
          <p className="text-[14px] text-[#c8cfee] leading-relaxed">
            Know another family who might enjoy a calm, ad-free space routine app? Share the link below.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            const shareUrl =
              typeof window !== 'undefined' ? window.location.origin : '';
            if (!shareUrl) return;
            try {
              if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                await navigator.share({
                  title: 'Starlight Routine',
                  text: 'A calm, ad-free space routine app for kids and families.',
                  url: shareUrl,
                });
                return;
              }
            } catch {
              // User cancelled share sheet or native share unavailable; fall back to clipboard copy
            }
            try {
              await navigator.clipboard.writeText(shareUrl);
              setCopiedShareLink(true);
              window.setTimeout(() => setCopiedShareLink(false), 2200);
            } catch {
              // Clipboard unavailable in restricted contexts
            }
          }}
          className="btn-glass inline-flex items-center gap-1.5 min-h-[46px] px-5 py-2 text-[14px] font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          {copiedShareLink ? (
            <Check className="w-4 h-4 text-[#7cf5be]" />
          ) : (
            <Share2 className="w-4 h-4 text-[#ffd07d]" />
          )}
          <span>{copiedShareLink ? 'Link copied!' : 'Share app link'}</span>
        </button>
      </div>
    </div>
  );
}
