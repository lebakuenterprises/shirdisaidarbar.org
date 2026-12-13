# Temple timings: source of truth

Confirmed by Ashok ji, 12 Dec 2026. These replace every earlier set of hours in the project docs and on both builds.

## Opening hours (Pacific time)

| Days | Open |
| --- | --- |
| Mon, Tue, Wed, Fri | 7:00 to 9:00 AM · 11:30 AM to 1:00 PM · 6:00 to 9:00 PM |
| Thu, Sat, Sun | 7:00 AM to 9:00 PM |

## Aarti times

| Aarti | Time | Status |
| --- | --- | --- |
| Kakad | 7:00 AM | Ashok ji: aarti never starts at 6:45. 7:00 AM matches opening time and the trysimmer activities page; confirm. |
| Madhyan | 12:00 PM | As on both builds; not yet confirmed |
| Dhoop | 6:30 PM | As on both builds; not yet confirmed |
| Shej | 8:30 PM | As on both builds; the old preview showed 8:45 PM; not yet confirmed |

Every aarti falls inside opening hours on every day.

## Still on the pages (unchanged)
- Saturdays: Shani oil abhishek 9:00 AM to 9:00 PM (trysimmer and reference build).

## What is wrong today (12 Dec 2026)
- Reference build (shirdisaidarbar.lebaku-enterprises.workers.dev): Kakad 6:45 AM; weekday hours 12 to 1 PM and 6:30 to 9 PM.
- ssd.trysimmer.com: homepage Kakad 6:45 AM; /program and /weekly-and-monthly-services say 7:00 AM; weekday hours 12 to 1 PM and 6:30 to 9 PM.
- Places to fix in code: the hours table, the aarti schedule, the Today strip and "Open now" logic, the aarti countdown, the live darshan "next stream" line, structured data (openingHours), and any copied inner page.
