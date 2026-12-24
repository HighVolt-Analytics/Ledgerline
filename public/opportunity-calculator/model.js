export const MODEL_VERSION = 'ledgerline-opportunity-v1'
export const CONFIG = {
  hoursPerMonth: 160,
  hoursPerDay: 8,
  reduction: { label: 'Ambitious', percent: 80 },
  sensitivityVolumes: [50, 100, 250, 500, 1000, 2000, 5000, 10000, 20000],
  sensitivityReductions: [30, 40, 50, 60, 70, 80],
  countries: {
    AU: { name: 'Australia', short: 'Australia', currency: 'AUD', symbol: 'A$', locale: 'en-AU', employeeCost: 4800, subscription: 500, variableCost: 0.25, costMax: 20000 },
    US: { name: 'United States', short: 'USA', currency: 'USD', symbol: 'US$', locale: 'en-US', employeeCost: 6000, subscription: 400, variableCost: 0.25, costMax: 20000 },
    SG: { name: 'Singapore', short: 'Singapore', currency: 'SGD', symbol: 'S$', locale: 'en-SG', employeeCost: 5500, subscription: 500, variableCost: 0.25, costMax: 20000 },
    IN: { name: 'India', short: 'India', currency: 'INR', symbol: '₹', locale: 'en-IN', employeeCost: 30000, subscription: 10000, variableCost: 20, costMax: 400000 },
  },
  defaults: { country: 'AU', invoices: 1000, minutes: 10, delay: 6 },
  invoiceMax: 20000,
}

export function calculate({ country, minutes, cost }, reduction = 80, invoices = 1000) {
  const c = CONFIG.countries[country]
  if (!c) throw new Error('unsupported_country')
  const hours = invoices * minutes / 60
  const hourly = cost / CONFIG.hoursPerMonth
  const curCost = hours * hourly
  const saved = hours * reduction / 100
  const gross = saved * hourly
  const baseSub = c.subscription
  const variable = c.variableCost * invoices
  const sub = baseSub + variable
  const net = gross - sub
  const newCost = curCost - gross + sub
  const roi = sub > 0 ? net / sub * 100 : 0
  const annualHours = saved * 12
  return {
    hours, hourly, curCost, saved, gross, baseSub, variable, sub, net, newCost, roi,
    fte: CONFIG.hoursPerMonth > 0 ? saved / CONFIG.hoursPerMonth : 0,
    costReduction: curCost > 0 ? (curCost - newCost) / curCost * 100 : 0,
    annual: { cur: curCost * 12, nw: newCost * 12, gross: gross * 12, sub: sub * 12, net: net * 12, hours: annualHours, days: annualHours / CONFIG.hoursPerDay },
  }
}
