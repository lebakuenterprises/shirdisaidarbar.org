// The Schedule as the site uses it: src/data/schedule.json (docs/temple-timings.md is its source), typed once here.
import json from '../data/schedule.json';
import type { Schedule } from './schedule';

export const schedule = json as unknown as Schedule;
