(function () {
  const chartsElement = document.getElementById('charts');
  const emptyElement = document.getElementById('empty');
  const statusElement = document.querySelector('.status');
  const statusLabel = document.querySelector('.status-label');
  const colors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2'];

  function setStatus(status) {
    statusElement.className = `status ${status}`;
    statusLabel.textContent = status[0].toUpperCase() + status.slice(1);
  }

  function svgElement(name, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function renderLine(chart, root) {
    const data = (chart.data || []).filter((point) => Number.isFinite(Number(point.value)));
    if (!data.length) return;
    const width = 700, height = 250, pad = { left: 48, right: 12, top: 14, bottom: 30 };
    const values = data.map((point) => Number(point.value));
    const min = Math.min(...values), max = Math.max(...values), range = Math.max(max - min, 1);
    const x = (index) => pad.left + (index / Math.max(data.length - 1, 1)) * (width - pad.left - pad.right);
    const y = (value) => pad.top + (1 - (value - min) / range) * (height - pad.top - pad.bottom);
    const svg = svgElement('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img' });
    for (let index = 0; index < 5; index += 1) {
      const value = min + (range / 4) * index;
      const lineY = y(value);
      svg.appendChild(svgElement('line', { x1: pad.left, x2: width - pad.right, y1: lineY, y2: lineY, stroke: 'rgba(148,163,184,.25)' }));
      const label = svgElement('text', { x: 0, y: lineY + 4, class: 'axis-label' });
      label.textContent = value.toFixed(1);
      svg.appendChild(label);
    }
    const path = data.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(Number(point.value))}`).join(' ');
    svg.appendChild(svgElement('path', { d: path, fill: 'none', stroke: chart.config.color || '#2563eb', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    root.appendChild(svg);
  }

  function renderBars(chart, root) {
    const data = chart.data || [];
    const width = 700, height = 250, max = Math.max(...data.map((point) => Number(point.value)), 1);
    const svg = svgElement('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img' });
    data.forEach((point, index) => {
      const barWidth = (width - 40) / Math.max(data.length, 1) - 8;
      const x = 20 + index * (barWidth + 8);
      const barHeight = (Number(point.value) / max) * 195;
      svg.appendChild(svgElement('rect', { x, y: 210 - barHeight, width: barWidth, height: barHeight, rx: 5, fill: point.color || colors[index % colors.length] }));
      const label = svgElement('text', { x: x + barWidth / 2, y: 230, 'text-anchor': 'middle', class: 'axis-label' });
      label.textContent = String(point.label || '').slice(0, 12);
      svg.appendChild(label);
    });
    root.appendChild(svg);
  }

  function renderPie(chart, root) {
    const data = chart.data || [], total = data.reduce((sum, point) => sum + Number(point.value), 0);
    const svg = svgElement('svg', { viewBox: '0 0 700 250', role: 'img' });
    let angle = -Math.PI / 2;
    data.forEach((point, index) => {
      const portion = total ? Number(point.value) / total : 0;
      const end = angle + portion * Math.PI * 2;
      const large = end - angle > Math.PI ? 1 : 0;
      const path = `M 145 125 L ${145 + 92 * Math.cos(angle)} ${125 + 92 * Math.sin(angle)} A 92 92 0 ${large} 1 ${145 + 92 * Math.cos(end)} ${125 + 92 * Math.sin(end)} Z`;
      svg.appendChild(svgElement('path', { d: path, fill: point.color || colors[index % colors.length], stroke: '#fff', 'stroke-width': 2 }));
      angle = end;
      const legend = svgElement('text', { x: 275, y: 54 + index * 24, class: 'legend' });
      legend.textContent = `${point.label || 'Event'}: ${point.value}`;
      svg.appendChild(legend);
    });
    const totalLabel = svgElement('text', { x: 145, y: 130, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#0f172a' });
    totalLabel.textContent = total;
    svg.appendChild(totalLabel);
    root.appendChild(svg);
  }

  function renderChart(chart) {
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('h2');
    title.textContent = chart.title;
    const description = document.createElement('p');
    description.textContent = chart.config.subtitle || '';
    const visual = document.createElement('div');
    visual.className = 'visual';
    card.append(title, description, visual);
    if (chart.chartType === 'pie') renderPie(chart, visual);
    else if (chart.chartType === 'bar') renderBars(chart, visual);
    else renderLine(chart, visual);
    return card;
  }

  function renderState(state) {
    chartsElement.replaceChildren(...(state.charts || []).map(renderChart));
    emptyElement.hidden = (state.charts || []).length > 0;
  }

  const socket = io({ transports: ['websocket', 'polling'], reconnection: true });
  socket.on('connect', () => { setStatus('connected'); socket.emit('remoteDashboard:requestState'); });
  socket.on('disconnect', () => setStatus('disconnected'));
  socket.io.on('reconnect_attempt', () => setStatus('reconnecting'));
  socket.on('remoteDashboard:state', renderState);
  socket.on('remoteDashboard:error', (message) => console.error(message));
  setStatus('connecting');
}());
