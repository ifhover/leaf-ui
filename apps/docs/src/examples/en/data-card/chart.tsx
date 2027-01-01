import { DataCard, Flex } from '@ifhover/leaf-ui';
import { LineChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { init, use } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { Activity, TrendingUp } from 'lucide-react';
import { useEffect, useRef } from 'react';

use([LineChart, GridComponent, SVGRenderer]);

const visits = [
  8460, 10480, 14840, 15620, 13780, 14060, 13840, 12100, 13980, 16240, 18400, 15920, 17703, 18624,
];

function VisitsTrend() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    const chart = init(element, undefined, { renderer: 'svg' });
    chart.setOption({
      animation: false,
      grid: { top: 2, right: 1, bottom: 0, left: 1 },
      xAxis: { type: 'category', show: false, boundaryGap: false },
      yAxis: { type: 'value', show: false, min: 4400, max: 'dataMax' },
      series: [
        {
          type: 'line',
          data: visits,
          showSymbol: false,
          smooth: 0.4,
          silent: true,
          lineStyle: { color: 'currentColor', width: 1.5, cap: 'round' },
          areaStyle: {
            opacity: 0.18,
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'currentColor' },
                { offset: 1, color: 'rgb(from currentColor r g b / 0)' },
              ],
            },
          },
        },
      ],
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(element);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, []);

  return (
    <div
      ref={container}
      role="img"
      aria-label="Daily visits rose from 8,460 to 18,624 over the last 14 days"
      style={{ width: '100%', height: '100%' }}
    />
  );
}

export function DataCardChart() {
  return (
    <DataCard
      icon={<Activity />}
      title="Daily visits"
      description="14-day trend"
      value="18,624"
      valueDescription={
        <Flex align="center" gap={4} style={{ color: 'var(--leaf-color-success-ink)' }}>
          up 5.2%
          <TrendingUp size={14} aria-hidden="true" />
        </Flex>
      }
      chart={<VisitsTrend />}
    />
  );
}
