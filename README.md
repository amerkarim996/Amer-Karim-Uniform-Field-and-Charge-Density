# Amer Karim · Uniform Field and Charge Density

The field between charged plates: the field a surface charge density makes, the voltage across a gap, and the force and work on a charge sitting in it. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Uniform-Field-and-Charge-Density/

## What it does

1. **The field.** `E = σ/(ε₀ε_r)`. One microcoulomb per square metre gives 112.9 kV/m in air, and a dielectric of 2.5 cuts it to that divided by 2.5, which is the whole reason insulators are put between plates.
2. **The voltage.** `V = Ed`, and back again from the voltage to the field, so the two cards have to agree: 112.9 kV/m over 5 mm is 565 V.
3. **The force and the work.** `F = qE` for a charge given in units of e, the acceleration from the electron mass, and the work over the gap, which comes out as the same number of electronvolts as the voltage. A negative charge gets the same force the other way.

A charge density of zero, a relative permittivity of zero or below one, a zero gap or distance, and a charge of zero are refused in Arabic. Capacitance and stored energy are not here: they live on the Capacitors page.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Field.fromChargeDensity(1, 1).fieldKvPerM   // 112.9 kV/m
Field.voltage(112941, 5).voltageV           // 564.7 V
Field.forceOnCharge(1, 112941, 5).workEv    // 564.7 eV
```

## Tests

```bash
npm test
```

Twelve tests with the built-in `node:test` runner: the 112.9 kV/m, the dielectric dividing the field, the doubling with charge density, the 565 V across 5 mm, the voltage and field agreeing both ways, the electron force and acceleration, the work being charge times voltage, the negative charge case, seven refusals with their Arabic messages, the constants, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
