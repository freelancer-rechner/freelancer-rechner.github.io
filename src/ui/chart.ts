export interface ChartSlice {
  label: string;
  value: number;
  color: string;
}

export function renderDonut(slices: ChartSlice[]): string {
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const rings =
    total <= 0
      ? `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="#e4dfd4" stroke-width="18" />`
      : slices
          .map((slice) => {
            const portion = Math.max(0, slice.value) / total;
            const length = portion * circumference;
            const dash = `${length} ${circumference - length}`;
            const circle = `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="${slice.color}" stroke-width="18" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)" />`;
            offset += length;
            return circle;
          })
          .join("");

  const legend = slices
    .map((slice) => {
      const pct = total > 0 ? Math.round((Math.max(0, slice.value) / total) * 100) : 0;
      return `<li><span class="swatch" style="background:${slice.color}"></span>${slice.label}<strong>${pct}%</strong></li>`;
    })
    .join("");

  return `
    <div class="donut-wrap">
      <svg class="donut" viewBox="0 0 160 160" role="img" aria-label="Aufteilung des Umsatzes">
        ${rings}
      </svg>
      <ul class="donut-legend">${legend}</ul>
    </div>
  `;
}
