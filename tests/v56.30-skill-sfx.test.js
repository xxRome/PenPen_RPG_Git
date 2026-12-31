// v56.30 — xxRome: skill cast/hit sound effect volumes −40%.
// One dial: SKILL_VOLUME (.6) in audio/cast-audio.js, applied at the
// cast trim inside playCast and, in app.js play(), only to the skill
// one-shot types (SKILL_SFX). Everything else — BGM buses, the kill
// harp, boss sounds, UI/coin/jingles — keeps its own level. The
// measured loudness proof lives in tests/volume-v56.03.test.js
// (assertSkillReduced) and the gate probe; these pins hold the shape.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const CAST = await import('../dist/js/audio/cast-audio.js')
const app = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
const castSrc = readFileSync(new URL('../dist/js/audio/cast-audio.js', import.meta.url), 'utf8')

test('v56.30: SKILL_VOLUME is .6, exported from cast-audio.js (one home)', () => {
  assert.equal(CAST.SKILL_VOLUME, 0.6)
  assert.match(castSrc, /export const SKILL_VOLUME=\.6/)
})

test('v56.30: playCast applies SKILL_VOLUME at its trim; CAST_TRIMS stay measured', () => {
  assert.match(castSrc, /trim\.gain\.value=castTrimFor\(id,slot\)\*SKILL_VOLUME/)
  // the recorded trim a stub ctx sees is exactly trim x 0.6
  const gains = []
  const ctx = {
    currentTime: 0,
    destination: {},
    createGain() { const g = { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; gains.push(g); return g },
    createOscillator() { return { type: '', frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} } },
  }
  CAST.playCast(ctx, 0, 6, {})
  assert.ok(Math.abs(gains[0].gain.value - CAST.castTrimFor(0, 6) * 0.6) < 1e-9)
})

test('v56.30: app.js imports the same constant; play() scales only the skill types', () => {
  assert.match(app, /import \{playCast,SKILL_VOLUME\} from '\.\.\/audio\/cast-audio\.js'/)
  const m = app.match(/const SKILL_SFX=new Set\(\[([^\]]+)\]\)/)
  assert.ok(m, 'SKILL_SFX set present')
  const types = [...m[1].matchAll(/'([a-zA-Z]+)'/g)].map(x => x[1]).sort()
  assert.deepEqual(types, ['beat', 'blink', 'highNote', 'hit', 'lowNote', 'midNote', 'rain', 'slam', 'slap'])
  assert.match(app, /trim\.gain\.value=\(SFX_TRIMS\[type\]\?\?1\)\*\(SKILL_SFX\.has\(type\)\?SKILL_VOLUME:1\)/)
})

test('v56.30: out-of-scope levels untouched (buses, kill volume, measured trims)', async () => {
  const BUSES = await import('../dist/js/audio/buses.js')
  assert.deepEqual(BUSES.BUS_GAINS, { music: .65, sfx: .60, master: .9 })
  const EV = await import('../dist/js/audio/event-sfx.js')
  assert.equal(EV.KILL_VOLUME, .70)
  assert.equal(EV.HARP_TRIM, 7.817)
})
