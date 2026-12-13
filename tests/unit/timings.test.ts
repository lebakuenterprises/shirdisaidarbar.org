// The confirmed temple timings (docs/temple-timings.md, Ashok ji, 12 Dec 2026), checked through the Schedule's public
// functions against the one data file every page reads.
import { describe, expect, it } from 'vitest';
import { litAarti, nextAarti, specialHours, specialWhen, status, windowsFor } from '../../src/lib/schedule';
import { stateSentence, statusLine } from '../../src/lib/dayline';
import { toMinutes, zonedToUtc } from '../../src/lib/time';
import { schedule } from '../../src/lib/schedule-data';

const at = (ymd: string, hhmm: string) => zonedToUtc(ymd, hhmm);
// 2026-12-14 is a Monday, 12-17 a Thursday.
const MON = '2026-12-14';

describe('aarti times', () => {
  it('never starts Kakad at 6:45: after Shej the next aarti is Kakad at 7:00 AM', () => {
    const n = nextAarti(schedule, at(MON, '21:00'));
    expect(n.aarti.id).toBe('kakad');
    expect(n.aarti.time).toBe('07:00');
    expect(n.minutesAway).toBe(10 * 60);
  });

  it('puts every aarti inside opening hours on every day of the week', () => {
    for (let day = 0; day < 7; day++) {
      for (const a of schedule.aartis) {
        const inside = windowsFor(schedule, day).some(([o, c]) => toMinutes(a.time) >= toMinutes(o) && toMinutes(a.time) < toMinutes(c));
        expect(inside, `${a.name} on day ${day}`).toBe(true);
      }
    }
  });
});

describe('open now and the next opening', () => {
  const say = (ymd: string, hhmm: string) => stateSentence(status(schedule, at(ymd, hhmm)));

  it('opens weekdays at 11:30 AM, half an hour before Madhyan', () => {
    expect(status(schedule, at(MON, '11:35')).state).toBe('open');
    expect(status(schedule, at(MON, '10:00')).opensAt).toEqual({ time: '11:30', when: 'today' });
    expect(say(MON, '10:00')).toBe('Closed now, opening at 11:30 AM today. Next, Madhyan Aarti at 12:00 PM.');
  });

  it('opens weekday evenings at 6:00 PM and stays open until 9:00 PM', () => {
    expect(say(MON, '14:00')).toBe('Closed now, opening at 6:00 PM today. Next, Dhoop Aarti at 6:30 PM.');
    expect(say(MON, '19:30')).toBe('Open now until 9:00 PM. Next, Shej Aarti at 8:30 PM.');
  });

  it('opens at 7:00 AM for Kakad, so the doors and the aarti share one time', () => {
    expect(say(MON, '22:00')).toBe('Closed now. The doors open at 7:00 AM tomorrow for Kakad Aarti.');
    expect(say(MON, '06:20')).toBe('Closed now. The doors open at 7:00 AM today for Kakad Aarti.');
    expect(status(schedule, at(MON, '07:10')).current?.id).toBe('kakad');
  });

  it('stays open all day on Thursday', () => {
    expect(say('2026-12-17', '15:00')).toBe('Open now until 9:00 PM. Next, Dhoop Aarti at 6:30 PM.');
  });
});

describe('statusLine: the short state for menus and page headers', () => {
  const line = (ymd: string, hhmm: string) => statusLine(status(schedule, at(ymd, hhmm)));

  it('says how long the doors stay open', () => {
    expect(line(MON, '11:35')).toBe('Open now until 1:00 PM');
  });

  it('names the aarti while it streams', () => {
    expect(line(MON, '12:10')).toBe('Live now: Madhyan Aarti');
  });

  it('gives the next opening, today or tomorrow', () => {
    expect(line(MON, '14:00')).toBe('Closed now. Opens at 6:00 PM');
    expect(line(MON, '22:00')).toBe('Closed now. Opens tomorrow at 7:00 AM');
  });
});

describe('weekly specials, from the same file', () => {
  it('reads the Saturday Shani oil abhishek in words', () => {
    expect(specialWhen(schedule, 'shani')).toBe('Saturdays, 9:00 AM to 9:00 PM');
  });

  it('gives just the hours, for a table that already names the day', () => {
    expect(specialHours(schedule, 'shani')).toBe('9:00 AM to 9:00 PM');
  });

  it('refuses an id the file does not have, so a typo fails the build', () => {
    expect(() => specialWhen(schedule, 'nope')).toThrow(/nope/);
  });
});

describe('the lamp-lit aarti', () => {
  const lit = (hhmm: string) => litAarti(status(schedule, at(MON, hhmm)));

  it('is the aarti streaming now', () => {
    expect(lit('12:10')).toBe('12:00');
  });

  it('is the next aarti when it comes later today', () => {
    expect(lit('10:00')).toBe('12:00');
  });

  it('is none after Shej, since the next one is tomorrow', () => {
    expect(lit('22:00')).toBeNull();
  });
});
