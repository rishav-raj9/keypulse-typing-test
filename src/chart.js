/**
 * Renders an interactive SVG performance chart (Net WPM, Raw WPM, and Error markers).
 */

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Renders the chart into `container`.
 * @param {HTMLElement} container
 * @param {Array<{ second: number, wpm: number, rawWpm: number, errors: number }>} timeline
 */
export function renderPerformanceChart(container, timeline) {
  container.innerHTML = '';

  if (!timeline || timeline.length === 0) {
    container.innerHTML = '<div class="chart-empty">Not enough data to plot timeline.</div>';
    return;
  }

  // Duplicate single sample so a 1-second test still renders a clean horizontal line
  const data =
    timeline.length === 1
      ? [
          { ...timeline[0], second: 0 },
          { ...timeline[0], second: timeline[0].second || 1 },
        ]
      : timeline;

  const width = 760;
  const height = 220;
  const pad = { top: 20, right: 20, bottom: 30, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    40,
    ...data.map((d) => Math.max(d.wpm, d.rawWpm))
  );
  const yMax = Math.ceil(maxVal / 20) * 20;

  const xScale = (idx) => pad.left + (idx / (data.length - 1)) * plotW;
  const yScale = (val) => pad.top + plotH - (val / yMax) * plotH;

  const wpmPoints = data.map((d, i) => ({ x: xScale(i), y: yScale(d.wpm), data: d }));
  const rawPoints = data.map((d, i) => ({ x: xScale(i), y: yScale(d.rawWpm), data: d }));

  const wpmPath = buildSmoothPath(wpmPoints);
  const rawPath = buildSmoothPath(rawPoints);
  const areaPath = `${wpmPath} L ${wpmPoints[wpmPoints.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${wpmPoints[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('class', 'perf-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Typing speed and accuracy timeline chart');

  // Gradient defs
  const defs = document.createElementNS(svgNS, 'defs');
  defs.innerHTML = `
    <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
      <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0" />
    </linearGradient>
  `;
  svg.appendChild(defs);

  // Horizontal grid lines (4 intervals)
  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const val = Math.round((yMax / ticks) * i);
    const y = yScale(val);

    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', pad.left);
    line.setAttribute('x2', width - pad.right);
    line.setAttribute('y1', y);
    line.setAttribute('y2', y);
    line.setAttribute('class', 'chart-grid-line');
    svg.appendChild(line);

    const label = document.createElementNS(svgNS, 'text');
    label.setAttribute('x', pad.left - 8);
    label.setAttribute('y', y + 4);
    label.setAttribute('text-anchor', 'end');
    label.setAttribute('class', 'chart-axis-label');
    label.textContent = String(val);
    svg.appendChild(label);
  }

  // X-axis labels
  const step = Math.max(1, Math.ceil(data.length / 8));
  data.forEach((d, idx) => {
    if (idx % step === 0 || idx === data.length - 1) {
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('x', xScale(idx));
      label.setAttribute('y', height - 8);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('class', 'chart-axis-label');
      label.textContent = `${d.second}s`;
      svg.appendChild(label);
    }
  });

  // Area + Raw path + WPM path
  const areaEl = document.createElementNS(svgNS, 'path');
  areaEl.setAttribute('d', areaPath);
  areaEl.setAttribute('fill', 'url(#wpmAreaGrad)');
  svg.appendChild(areaEl);

  const rawEl = document.createElementNS(svgNS, 'path');
  rawEl.setAttribute('d', rawPath);
  rawEl.setAttribute('class', 'chart-line-raw');
  svg.appendChild(rawEl);

  const wpmEl = document.createElementNS(svgNS, 'path');
  wpmEl.setAttribute('d', wpmPath);
  wpmEl.setAttribute('class', 'chart-line-wpm');
  svg.appendChild(wpmEl);

  // Error dots
  data.forEach((d, idx) => {
    if (d.errors > 0) {
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', xScale(idx));
      dot.setAttribute('cy', yScale(d.wpm));
      dot.setAttribute('r', '4');
      dot.setAttribute('class', 'chart-error-dot');
      svg.appendChild(dot);
    }
  });

  // Interactive hover crosshair & tooltip
  const hoverLine = document.createElementNS(svgNS, 'line');
  hoverLine.setAttribute('y1', pad.top);
  hoverLine.setAttribute('y2', pad.top + plotH);
  hoverLine.setAttribute('class', 'chart-hover-line');
  hoverLine.style.display = 'none';
  svg.appendChild(hoverLine);

  const hoverDot = document.createElementNS(svgNS, 'circle');
  hoverDot.setAttribute('r', '5');
  hoverDot.setAttribute('class', 'chart-hover-dot');
  hoverDot.style.display = 'none';
  svg.appendChild(hoverDot);

  const tooltip = document.createElement('div');
  tooltip.className = 'chart-tooltip hidden';

  container.appendChild(svg);
  container.appendChild(tooltip);

  svg.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(pad.left, Math.min(width - pad.right, relX));
    const ratio = (clampedX - pad.left) / plotW;
    const idx = Math.round(ratio * (data.length - 1));
    const pt = wpmPoints[idx];
    if (!pt) return;

    hoverLine.setAttribute('x1', pt.x);
    hoverLine.setAttribute('x2', pt.x);
    hoverLine.style.display = 'block';

    hoverDot.setAttribute('cx', pt.x);
    hoverDot.setAttribute('cy', pt.y);
    hoverDot.style.display = 'block';

    tooltip.classList.remove('hidden');
    tooltip.innerHTML = `
      <div class="tt-sec">${pt.data.second}s</div>
      <div class="tt-row"><span>WPM</span><strong>${pt.data.wpm}</strong></div>
      <div class="tt-row"><span>Raw</span><strong>${pt.data.rawWpm}</strong></div>
      ${pt.data.errors > 0 ? `<div class="tt-row tt-err"><span>Errors</span><strong>${pt.data.errors}</strong></div>` : ''}
    `;

    const pctX = (pt.x / width) * 100;
    tooltip.style.left = `${Math.min(82, Math.max(18, pctX))}%`;
  });

  svg.addEventListener('mouseleave', () => {
    hoverLine.style.display = 'none';
    hoverDot.style.display = 'none';
    tooltip.classList.add('hidden');
  });
}
