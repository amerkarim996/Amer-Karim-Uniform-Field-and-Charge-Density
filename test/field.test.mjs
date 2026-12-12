import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import F from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('one microcoulomb per square metre makes 113 kV per metre', () => {
  const r = F.fromChargeDensity(1, 1);
  assert.ok(near(r.fieldVm, 112941, 50));
  assert.ok(near(r.fieldKvPerM, 112.94, 0.05));
});

test('a dielectric weakens the field by its relative permittivity', () => {
  const air = F.fromChargeDensity(1, 1).fieldVm;
  const mica = F.fromChargeDensity(1, 2.5).fieldVm;
  assert.ok(near(air / mica, 2.5, 1e-12));
});

test('the field doubles with the charge density', () => {
  assert.ok(near(F.fromChargeDensity(2, 1).fieldVm / F.fromChargeDensity(1, 1).fieldVm, 2, 1e-12));
});

test('113 kV per metre across five millimetres is 565 volts', () => {
  const v = F.voltage(112941, 5);
  assert.ok(near(v.voltageV, 564.7, 0.5));
  assert.ok(near(v.gapM, 0.005, 1e-15));
});

test('the voltage and the field agree both ways', () => {
  const f = F.fieldFromVoltage(564.7, 5);
  assert.ok(near(f.fieldVm, 112940, 60));
});

test('an electron in that field feels 1.8e-14 N and accelerates at 2e16 m/s2', () => {
  const r = F.forceOnCharge(1, 112941, 5);
  assert.ok(near(r.forceN, 1.809e-14, 1e-16));
  assert.ok(near(r.acceleration, 1.986e16, 1e14));
});

test('the work over five millimetres is the charge times the voltage', () => {
  const r = F.forceOnCharge(1, 112941, 5);
  assert.ok(near(r.workEv, 564.7, 0.6));
  assert.ok(near(r.workJ, 564.7 * 1.602176634e-19, 1e-16));
});

test('a negative charge feels the same force the other way, and the work is the same size', () => {
  const pos = F.forceOnCharge(1, 112941, 5);
  const neg = F.forceOnCharge(-1, 112941, 5);
  assert.ok(near(neg.forceN, pos.forceN, 1e-20));
  assert.ok(near(neg.workJ, pos.workJ, 1e-20));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => F.fromChargeDensity(0, 1), /كثافة الشحنة لازم تكون أكبر من صفر/);
  assert.throws(() => F.fromChargeDensity(1, 0), /السماحية النسبية لازم تكون أكبر من صفر/);
  assert.throws(() => F.fromChargeDensity(1, 0.5), /السماحية النسبية مش ممكن تكون أقل من واحد/);
  assert.throws(() => F.voltage(1000, 0), /المسافة بين الصفيحتين لازم تكون أكبر من صفر/);
  assert.throws(() => F.fieldFromVoltage(100, 0), /المسافة بين الصفيحتين لازم تكون أكبر من صفر/);
  assert.throws(() => F.forceOnCharge(0, 1000, 5), /الشحنة لازم تكون أكبر من صفر أو أصغر من صفر/);
  assert.throws(() => F.forceOnCharge(1, 1000, 0), /المسافة لازم تكون أكبر من صفر/);
});

test('the constants are the defined ones', () => {
  assert.equal(F.EPS0, 8.8541878128e-12);
  assert.equal(F.E, 1.602176634e-19);
  assert.equal(F.ME, 9.1093837015e-31);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Field);
  assert.ok(near(sandbox.Field.fromChargeDensity(1, 1).fieldVm, 112941, 50));
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Field.fromChargeDensity', 'Field.voltage', 'Field.forceOnCharge'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/8\.854|1\.602|9\.109/.test(pageSource), 'the page must not carry the constants itself');
});
