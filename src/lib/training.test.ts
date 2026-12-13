import { describe, expect, it } from 'vitest';
import example from './fixtures/overview-v1.json';
import {
  emptySource,
  isTrainingOverview,
  nextSourceState,
  parseTrainingOverview,
  readSavedSource,
  sourceToSave,
  TRAINING_ERRORS,
  formatDay,
  formatKg,
  formatKgChange,
  weekProgress,
} from './logic';
import { fetchTraining } from './sources/training';
import type { TrainingOverview } from './types';

const fakeFetch = (status: number, body: unknown) =>
  (async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })) as typeof fetch;

describe('parsing Løft /overview (version 1)', () => {
  it('reads the example response', () => {
    const r = parseTrainingOverview(example);
    expect(r).toEqual({
      ok: true,
      data: {
        generatedAt: Date.parse('2026-12-13T20:00:00.000Z'),
        week: { workouts: 3, goal: 4, volumeKg: 18250, minutes: 190 },
        streakWeeks: 6,
        lastWorkout: { date: '2026-12-12', title: 'Push', minutes: 62, volumeKg: 7400 },
        keyLifts: [
          { name: 'Bænkpres', e1rmKg: 102.5, change4wKg: 2.5 },
          { name: 'Squat', e1rmKg: 140, change4wKg: null },
        ],
        recentRecords: [{ exercise: 'Squat', kg: 140, reps: 3, date: '2026-12-10' }],
      },
    });
  });

  it('ignores unknown fields and broken list items', () => {
    const r = parseTrainingOverview({ ...example, newThing: 1, keyLifts: [{ name: 'X' }, ...example.keyLifts] });
    expect(r.ok && r.data.keyLifts).toHaveLength(2);
    expect(parseTrainingOverview({ ...example, lastWorkout: null })).toMatchObject({ ok: true, data: { lastWorkout: null } });
  });

  it('is an error, not a crash, for missing fields or another version', () => {
    const { week: _w, ...noWeek } = example;
    expect(parseTrainingOverview(noWeek)).toEqual({ ok: false, error: TRAINING_ERRORS.format });
    expect(parseTrainingOverview({ ...example, streakWeeks: '6' })).toEqual({ ok: false, error: TRAINING_ERRORS.format });
    expect(parseTrainingOverview({ ...example, lastWorkout: { title: 'x' } })).toEqual({ ok: false, error: TRAINING_ERRORS.format });
    expect(parseTrainingOverview({ ...example, version: 2 })).toEqual({ ok: false, error: TRAINING_ERRORS.version });
    for (const bad of [null, 'x', [], undefined]) expect(parseTrainingOverview(bad).ok).toBe(false);
  });
});

describe('fetching training stats', () => {
  it('returns the data on 200', async () => {
    expect((await fetchTraining('/x', fakeFetch(200, example))).ok).toBe(true);
  });

  it('maps errors to Danish texts', async () => {
    expect(await fetchTraining('/x', fakeFetch(401, { error: 'unauthorized' }))).toEqual({ ok: false, error: TRAINING_ERRORS.key });
    expect(await fetchTraining('/x', fakeFetch(404, { error: 'no_data' }))).toEqual({ ok: false, error: TRAINING_ERRORS.noData });
    expect(await fetchTraining('/x', fakeFetch(404, '<html>Not found</html>'))).toEqual({ ok: false, error: TRAINING_ERRORS.offline });
    expect(await fetchTraining('/x', fakeFetch(502, 'Bad gateway'))).toEqual({ ok: false, error: TRAINING_ERRORS.offline });
    expect(await fetchTraining('/x', fakeFetch(200, 'not json'))).toEqual({ ok: false, error: TRAINING_ERRORS.format });
    const down = (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch;
    expect(await fetchTraining('/x', down)).toEqual({ ok: false, error: TRAINING_ERRORS.offline });
  });
});

describe('keeping the last good data', () => {
  const data = (parseTrainingOverview(example) as { data: TrainingOverview }).data;

  it('replaces data on success and keeps it on failure', () => {
    const first = nextSourceState(emptySource<TrainingOverview>(), { ok: true, data }, 1000);
    expect(first).toEqual({ data, updatedAt: 1000, error: null });
    const failed = nextSourceState(first, { ok: false, error: TRAINING_ERRORS.offline }, 2000);
    expect(failed).toEqual({ data, updatedAt: 1000, error: TRAINING_ERRORS.offline });
    expect(nextSourceState(failed, { ok: true, data }, 3000)).toEqual({ data, updatedAt: 3000, error: null });
  });

  it('saves and reads back only good data', () => {
    const saved = sourceToSave({ data, updatedAt: 1000, error: 'x' });
    expect(readSavedSource(saved, isTrainingOverview)).toEqual({ data, updatedAt: 1000, error: null });
    expect(sourceToSave(emptySource())).toBeNull();
    for (const raw of [null, '', '{', '{"data":{"x":1},"updatedAt":1}', '{"data":null}']) {
      expect(readSavedSource(raw, isTrainingOverview)).toEqual(emptySource());
    }
  });
});

describe('training text on the tile', () => {
  const now = new Date(2026, 11, 13, 21);
  it('formats kilos the Danish way', () => {
    expect(formatKg(102.5)).toBe('102,5 kg');
    expect(formatKg(18250)).toBe('18.250 kg');
    expect(formatKgChange(2.5)).toBe('+2,5 kg');
    expect(formatKgChange(-5)).toBe('−5 kg');
    expect(formatKgChange(0.01)).toBe('±0 kg');
  });

  it('names the day of the last workout', () => {
    expect(formatDay('2026-12-13', now)).toBe('i dag');
    expect(formatDay('2026-12-12', now)).toBe('i går');
    expect(formatDay('2026-12-10', now)).toBe('tor 10. dec');
    expect(formatDay('garbage', now)).toBe('garbage');
  });

  it('caps the weekly progress at the goal', () => {
    expect(weekProgress(3, 4)).toBe(0.75);
    expect(weekProgress(5, 4)).toBe(1);
    expect(weekProgress(2, 0)).toBe(0);
  });
});
