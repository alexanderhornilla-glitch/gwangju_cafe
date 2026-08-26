import { escapeHtml } from '../core/format.js';
export function barChart(data,{format=v=>String(v)}={}){
  const max=Math.max(1,...data.map(d=>Number(d.value||0)));
  return `<div class="chart"><div class="chart-bars">${data.map(d=>`<div class="chart-bar-wrap" title="${escapeHtml(d.label)}: ${escapeHtml(format(d.value))}"><span class="chart-value">${escapeHtml(format(d.value))}</span><div class="chart-bar" style="height:${Math.max(2,(Number(d.value||0)/max)*100)}%"></div><span class="chart-label">${escapeHtml(d.shortLabel||d.label)}</span></div>`).join('')}</div></div>`;
}
