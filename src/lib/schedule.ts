// The Schedule: the four daily Aartis and the temple's weekly hours. Ported from the design system's bundle.js,
// extended for several open windows per day (weekdays have three).
import { formatTime, templeNow, toMinutes, type Hhmm } from './time';

export interface Aarti { id: string; name: string; hint: string; time: Hhmm }
export interface HoursRow { label: string; /** 0 = Sunday */ days: number[]; windows: [Hhmm, Hhmm][] }
/** A weekly happening with clock times, such as the Saturday Shani oil abhishek. */
export interface Special { id: string; name: string; /** 0 = Sunday */ days: number[]; from: Hhmm; to: Hhmm }
export interface Schedule { aartis: Aarti[]; hours: HoursRow[]; specials: Special[]; liveMinutes: number; soonMinutes: number }

export interface NextAarti { aarti: Aarti; tomorrow: boolean; minutesAway: number }
export interface Status {
  state: 'open' | 'live' | 'closed';
  /** The Aarti happening now, while live. */
  current: Aarti | null;
  next: NextAarti;
  /** Within soonMinutes of the next Aarti, and not live. */
  soon: boolean;
  /** End of the open window we are in. */
  closesAt: Hhmm | null;
  /** When closed: the next opening. */
  opensAt: { time: Hhmm; when: 'today' | 'tomorrow' | number } | null;
}

export const windowsFor = (s: Schedule, day: number): [Hhmm, Hhmm][] => s.hours.find((h) => h.days.includes(day))?.windows ?? [];

export function nextAarti(s: Schedule, date?: Date): NextAarti {
  const now = templeNow(date).minutes;
  const today = s.aartis.find((a) => toMinutes(a.time) > now);
  if (today) return { aarti: today, tomorrow: false, minutesAway: toMinutes(today.time) - now };
  const first = s.aartis[0]!;
  return { aarti: first, tomorrow: true, minutesAway: 1440 - now + toMinutes(first.time) };
}

export function status(s: Schedule, date?: Date): Status {
  const { day, minutes } = templeNow(date);
  const current = s.aartis.find((a) => minutes >= toMinutes(a.time) && minutes < toMinutes(a.time) + s.liveMinutes) ?? null;
  const window = windowsFor(s, day).find(([o, c]) => minutes >= toMinutes(o) && minutes < toMinutes(c));
  const next = nextAarti(s, date);

  let opensAt: Status['opensAt'] = null;
  if (!window) {
    for (let ahead = 0; ahead < 7 && !opensAt; ahead++) {
      const w = windowsFor(s, (day + ahead) % 7).find(([o]) => ahead > 0 || toMinutes(o) > minutes);
      if (w) opensAt = { time: w[0], when: ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : (day + ahead) % 7 };
    }
  }
  return {
    state: current ? 'live' : window ? 'open' : 'closed',
    current,
    next,
    soon: !current && next.minutesAway <= s.soonMinutes,
    closesAt: window ? window[1] : null,
    opensAt,
  };
}

/** 18 -> "begins in 18 min" */
export const countdownText = (mins: number): string => (mins <= 1 ? 'begins now' : `begins in ${mins} min`);

const PLURAL_DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

export function special(s: Schedule, id: string): Special {
  const sp = s.specials.find((x) => x.id === id);
  if (!sp) throw new Error(`schedule.json has no special "${id}"`);
  return sp;
}

/** 'shani' -> "9:00 AM to 9:00 PM" */
export function specialHours(s: Schedule, id: string): string {
  const sp = special(s, id);
  return `${formatTime(sp.from)} to ${formatTime(sp.to)}`;
}

/** 'shani' -> "Saturdays, 9:00 AM to 9:00 PM" */
export function specialWhen(s: Schedule, id: string): string {
  const days = special(s, id).days.map((d) => PLURAL_DAYS[d]).join(' and ');
  return `${days}, ${specialHours(s, id)}`;
}

/** The aarti that wears lamp light: the one streaming now, else the next one today; none once today's are done. */
export function litAarti(st: Status): Hhmm | null {
  if (st.state === 'live') return st.current!.time;
  return st.next.tomorrow ? null : st.next.aarti.time;
}
