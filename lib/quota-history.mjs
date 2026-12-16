// 只保存官网本次核对成功的数字。按时间排序，保留 90 天及之前最后一个基准点。
export function recordQuotas(previous, report) {
  if (!Number.isSafeInteger(report.at) || report.at <= 0 || previous.at > report.at ||
      !Number.isSafeInteger(previous.at) || previous.at < 0 || !Array.isArray(previous.samples)) {
    throw Error('Invalid timeline');
  }
  const cutoff = report.at - 90 * 86400000;
  const ids = new Set(report.rows.map(r => r.id));
  const samples = [];
  const baseline = new Map();
  const validAmount = n => Number.isInteger(n) && n > 0 && n <= 1000000;
  let last = 0;
  for (const sample of previous.samples) {
    const [time, values] = sample;
    if (!Number.isSafeInteger(time) || time <= last || time > previous.at ||
        !values || Array.isArray(values) || typeof values !== 'object') throw Error('Invalid sample');
    last = time;
    for (const [id, amount] of Object.entries(values)) {
      if (!ids.has(id) || !validAmount(amount)) throw Error('Invalid quota');
      if (time < cutoff) baseline.set(id, [time, amount]);
    }
    if (time >= cutoff) samples.push(sample);
  }
  const before = new Map();
  for (const [id,[time,amount]] of baseline) {
    if (!before.has(time)) before.set(time, {});
    before.get(time)[id] = amount;
  }
  const values = {};
  for (const r of report.rows) {
    if (r.state !== 'matched' || r.amount === null) continue;
    if (r.confirmed !== report.at || !validAmount(r.amount)) throw Error('Unconfirmed quota');
    values[r.id] = r.amount;
  }
  if (report.at > previous.at && Object.keys(values).length) samples.push([report.at, values]);
  return {at:report.at, samples:[...[...before].sort(([a],[b]) => a-b), ...samples]};
}
