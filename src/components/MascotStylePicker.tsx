import { CrewAccentKey, MascotGender, MascotId, MeteorColorKey, MeteorTypeKey, NovaColorKey } from '../types';
import { CREW_ACCENTS, MASCOT_ROSTER, METEOR_COLORS, METEOR_TYPES, NOVA_COLORS } from '../data/mascotStyles';

interface MascotStylePickerProps {
  mascotId: MascotId;
  mascotGender?: MascotGender;
  novaColor: NovaColorKey;
  meteorType: MeteorTypeKey;
  meteorColor: MeteorColorKey;
  crewAccent: CrewAccentKey;
  onChangeMascot: (id: MascotId) => void;
  onChangeMascotGender?: (gender: MascotGender) => void;
  onChangeNovaColor: (c: NovaColorKey) => void;
  onChangeMeteorType: (t: MeteorTypeKey) => void;
  onChangeMeteorColor: (c: MeteorColorKey) => void;
  onChangeCrewAccent: (c: CrewAccentKey) => void;
  compact?: boolean;
}

export function MascotStylePicker({
  mascotId,
  mascotGender,
  novaColor,
  meteorType,
  meteorColor,
  crewAccent,
  onChangeMascot,
  onChangeMascotGender,
  onChangeNovaColor,
  onChangeMeteorType,
  onChangeMeteorColor,
  onChangeCrewAccent,
  compact = false,
}: MascotStylePickerProps) {
  const kidsBuddies = MASCOT_ROSTER.filter((m) => m.track === '3-8');
  const crewBuddies = MASCOT_ROSTER.filter((m) => m.track === '9-16');

  const renderStylePanel = () => {
    if (mascotId === 'nova') {
      const active = NOVA_COLORS.find((c) => c.id === novaColor) || NOVA_COLORS[0];
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-[#f4f1ff]">Supernova Color</span>
            <span className="text-[13px] text-[#ffc060] font-medium">
              {active.label} · {active.desc}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {NOVA_COLORS.map((opt) => {
              const selected = novaColor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeNovaColor(opt.id)}
                  aria-pressed={selected}
                  aria-label={`${opt.label} supernova color`}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 cursor-pointer transition-colors ${
                    selected
                      ? 'border-[#ffc060] bg-[#ffc060]/15 text-[#f4f1ff]'
                      : 'border-[#b9c0e6]/20 bg-[#1a224e]/60 text-[#b9c0e6] hover:border-[#b9c0e6]/55'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border border-white/60 shadow-sm"
                    style={{ background: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium leading-tight text-center">
                    {opt.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (mascotId === 'dwight') {
      const activeType = METEOR_TYPES.find((t) => t.id === meteorType) || METEOR_TYPES[0];
      const activeColor = METEOR_COLORS.find((c) => c.id === meteorColor) || METEOR_COLORS[0];
      return (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-[#f4f1ff]">Meteorite Type</span>
              <span className="text-[13px] text-[#6ff0b4] font-medium">{activeType.desc}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {METEOR_TYPES.map((t) => {
                const selected = meteorType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeMeteorType(t.id)}
                    aria-pressed={selected}
                    className={`min-h-[40px] px-3 py-1.5 text-[13px] font-semibold cursor-pointer transition-all ${
                      selected ? 'btn-glass-amber' : 'btn-glass text-[#c3caeb]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-[#f4f1ff]">Meteorite Color</span>
              <span className="text-[13px] text-[#ffc060] font-medium">{activeColor.label}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {METEOR_COLORS.map((col) => {
                const selected = meteorColor === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onChangeMeteorColor(col.id)}
                    aria-pressed={selected}
                    aria-label={`${col.label} meteorite color`}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#ffc060] bg-[#ffc060]/15 text-[#f4f1ff]'
                        : 'border-[#b9c0e6]/20 bg-[#1a224e]/60 text-[#b9c0e6] hover:border-[#b9c0e6]/55'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-full border border-white/50 shadow-sm"
                      style={{ background: col.swatch }}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium leading-tight text-center">
                      {col.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // Cosmic Crew accent color picker (Vega / Lyra / Atlas)
    const activeCrew = CREW_ACCENTS.find((c) => c.id === crewAccent) || CREW_ACCENTS[0];
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[14px] font-semibold text-[#f4f1ff]">Accent Glow</span>
          <span className="text-[13px] text-[#6ff0b4] font-medium">{activeCrew.label}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CREW_ACCENTS.map((opt) => {
            const selected = crewAccent === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeCrewAccent(opt.id)}
                aria-pressed={selected}
                aria-label={`${opt.label} accent color`}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 cursor-pointer transition-colors ${
                  selected
                    ? 'border-[#6ff0b4] bg-[#6ff0b4]/15 text-[#f4f1ff]'
                    : 'border-[#b9c0e6]/20 bg-[#1a224e]/60 text-[#b9c0e6] hover:border-[#b9c0e6]/55'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full border border-white/60 shadow-sm"
                  style={{ background: opt.swatch }}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-tight text-center">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`glass-card w-full flex flex-col gap-3 text-start ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      {/* Classic (Ages 3–8) */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-[#ffd07d] uppercase tracking-wider">
          Little Explorers · Ages 3–8
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {kidsBuddies.map((b) => {
            const active = mascotId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onChangeMascot(b.id)}
                aria-pressed={active}
                className={`flex flex-col items-start p-3 rounded-[20px] text-start cursor-pointer transition-all ${
                  active ? 'choice-card-amber text-[#f5f3ff]' : 'choice-card text-[#c3caeb]'
                }`}
              >
                <span className="text-[14px] font-semibold text-[#f5f3ff]">{b.title}</span>
                {!compact && <span className="text-[11px] text-[#c3caeb] leading-tight mt-0.5">{b.desc}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cosmic Crew (Ages 9–16) */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-[#6ff0b4] uppercase tracking-wider">
          Cosmic Crew · Ages 9–16
        </span>
        <div className="grid grid-cols-3 gap-2.5">
          {crewBuddies.map((b) => {
            const active = mascotId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onChangeMascot(b.id)}
                aria-pressed={active}
                className={`flex flex-col items-start p-3 rounded-[20px] text-start cursor-pointer transition-all ${
                  active ? 'choice-card-mint text-[#f5f3ff]' : 'choice-card text-[#c3caeb]'
                }`}
              >
                <span className="text-[14px] font-semibold text-[#f5f3ff] leading-tight">{b.name}</span>
                <span className="text-[11px] text-[#c3caeb] leading-tight mt-0.5">
                  {b.title.replace(`${b.name} the `, '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {onChangeMascotGender && (
        <div className="pt-2.5 border-t border-white/10 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-[#f4f1ff]">Buddy Identity</span>
            <span className="text-[12px] text-[#b9c0e6]">
              {mascotGender === 'nonbinary'
                ? 'They / Them'
                : mascotGender === 'girl'
                  ? 'She / Her'
                  : 'He / Him'}
            </span>
          </div>
          <div className="segmented-track grid grid-cols-3 gap-1" role="group" aria-label="Buddy identity">
            {(
              [
                { id: 'boy', label: 'Boy' },
                { id: 'girl', label: 'Girl' },
                { id: 'nonbinary', label: 'Non-binary' },
              ] as { id: MascotGender; label: string }[]
            ).map((opt) => {
              const active = mascotGender === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeMascotGender(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-2 py-1 rounded-full text-[13px] font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    active ? 'btn-primary !shadow-none' : 'text-[#c3caeb] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-2.5 border-t border-white/10">{renderStylePanel()}</div>
    </div>
  );
}
