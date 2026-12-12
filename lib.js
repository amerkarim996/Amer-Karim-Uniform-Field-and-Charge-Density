/*
 * The uniform field between charged plates: the field the charge density makes, the voltage
 * that goes with a gap, and the force and the work on a charge sitting in it.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Field = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EPS0 = 8.8541878128e-12;
  var E = 1.602176634e-19;
  var ME = 9.1093837015e-31;
  var MP = 1.67262192369e-27;

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  /* E = sigma / (eps0 epsR). The dielectric only weakens the field, it cannot strengthen it. */
  function fromChargeDensity(microCoulombsPerM2, relativePermittivity) {
    var sigma = positive(microCoulombsPerM2, 'كثافة الشحنة لازم تكون أكبر من صفر') * 1e-6;
    var er = relativePermittivity === undefined || relativePermittivity === null || relativePermittivity === '' ? 1 : positive(relativePermittivity, 'السماحية النسبية لازم تكون أكبر من صفر');
    if (er < 1) fail('السماحية النسبية مش ممكن تكون أقل من واحد');
    var field = sigma / (EPS0 * er);
    return { fieldVm: field, fieldKvPerM: field / 1000, sigma: sigma, er: er };
  }

  /* The voltage across a gap in that field, and the field a voltage makes over a gap. */
  function voltage(fieldVm, gapMm) {
    var f = Number(fieldVm);
    if (!isFinite(f)) fail('شدة المجال لازم تكون رقم');
    var d = positive(gapMm, 'المسافة بين الصفيحتين لازم تكون أكبر من صفر') / 1000;
    return { voltageV: f * d, gapM: d };
  }

  function fieldFromVoltage(voltageV, gapMm) {
    var v = Number(voltageV);
    if (!isFinite(v)) fail('فرق الجهد لازم يكون رقم');
    var d = positive(gapMm, 'المسافة بين الصفيحتين لازم تكون أكبر من صفر') / 1000;
    return { fieldVm: v / d, fieldKvPerM: v / d / 1000, gapM: d };
  }

  /* The force on a charge in the field, the acceleration it gives, and the work over a distance. */
  function forceOnCharge(chargeInE, fieldVm, distanceMm) {
    var q = Number(chargeInE);
    if (!isFinite(q) || q === 0) fail('الشحنة لازم تكون أكبر من صفر أو أصغر من صفر، مش صفر');
    var f = Number(fieldVm);
    if (!isFinite(f)) fail('شدة المجال لازم تكون رقم');
    var d = positive(distanceMm, 'المسافة لازم تكون أكبر من صفر') / 1000;
    var coulomb = q * E;
    var force = Math.abs(coulomb * f);
    var mass = Math.abs(q) >= 1 && Math.abs(q) > 1000 ? MP : ME;
    return {
      chargeC: coulomb,
      forceN: force,
      acceleration: force / mass,
      workJ: force * d,
      workEv: force * d / E
    };
  }

  return { EPS0: EPS0, E: E, ME: ME, MP: MP,
    fromChargeDensity: fromChargeDensity, voltage: voltage, fieldFromVoltage: fieldFromVoltage, forceOnCharge: forceOnCharge };
});
