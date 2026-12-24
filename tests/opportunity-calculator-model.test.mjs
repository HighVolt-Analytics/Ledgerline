import test from 'node:test'
import assert from 'node:assert/strict'
import { CONFIG, calculate } from '../public/opportunity-calculator/model.js'

test('calculator model preserves the existing default Australia result', () => {
  const result = calculate({ country: 'AU', minutes: 10, cost: 4800 }, 80, 1000)
  assert.equal(result.hours, 166.66666666666666)
  assert.equal(result.sub, 750)
  assert.ok(Math.abs(result.net - 3250) < 1e-9)
  assert.equal(result.annual.net, result.net * 12)
})

test('all four country pricing and currency assumptions stay present', () => {
  assert.deepEqual(Object.keys(CONFIG.countries), ['AU', 'US', 'SG', 'IN'])
  assert.deepEqual(Object.values(CONFIG.countries).map((item) => item.currency), ['AUD', 'USD', 'SGD', 'INR'])
  assert.deepEqual(Object.values(CONFIG.countries).map((item) => item.variableCost), [0.25, 0.25, 0.25, 20])
  for (const [country, cfg] of Object.entries(CONFIG.countries)) {
    const result = calculate({ country, minutes: 10, cost: cfg.employeeCost }, 80, 1000)
    assert.equal(result.baseSub, cfg.subscription)
    assert.equal(result.variable, cfg.variableCost * 1000)
  }
})

test('default country results match the 20 Dec 2026 opportunity model sheets', () => {
  const cases = [
    { country: 'AU', cost: 4800, sub: 750, net: 3250, annualNet: 39000, roi: 3250 / 750 * 100 },
    { country: 'US', cost: 6000, sub: 650, net: 4350, annualNet: 52200, roi: 4350 / 650 * 100 },
    { country: 'SG', cost: 5500, sub: 750, net: 55000 / 12 - 750, annualNet: 46000, roi: (55000 / 12 - 750) / 750 * 100 },
    { country: 'IN', cost: 30000, sub: 30000, net: -5000, annualNet: -60000, roi: -5000 / 30000 * 100 },
  ]
  for (const item of cases) {
    const result = calculate({ country: item.country, minutes: 10, cost: item.cost }, 80, 1000)
    assert.equal(result.sub, item.sub)
    assert.ok(Math.abs(result.net - item.net) < 1e-9)
    assert.ok(Math.abs(result.annual.net - item.annualNet) < 1e-6)
    assert.ok(Math.abs(result.roi - item.roi) < 1e-9)
  }
})

test('zero volume and high cost of waiting floor behave as designed', () => {
  const zero = calculate({ country: 'AU', minutes: 10, cost: 4800 }, 80, 0)
  assert.equal(zero.hours, 0)
  assert.equal(zero.annual.net, -6000)
  assert.equal(calculate({ country: 'AU', minutes: 10, cost: 4800 }, 80, -1).hours, -1 / 6)
})
