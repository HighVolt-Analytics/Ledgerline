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
  for (const [country, cfg] of Object.entries(CONFIG.countries)) {
    const result = calculate({ country, minutes: 10, cost: cfg.employeeCost }, 80, 1000)
    assert.equal(result.baseSub, cfg.subscription)
    assert.equal(result.variable, cfg.variableCost * 1000)
  }
})

test('zero volume and high cost of waiting floor behave as designed', () => {
  const zero = calculate({ country: 'AU', minutes: 10, cost: 4800 }, 80, 0)
  assert.equal(zero.hours, 0)
  assert.equal(zero.annual.net, -6000)
  assert.equal(calculate({ country: 'AU', minutes: 10, cost: 4800 }, 80, -1).hours, -1 / 6)
})
