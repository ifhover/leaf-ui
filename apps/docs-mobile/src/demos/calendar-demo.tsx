import { Calendar, type CalendarValue, CalendarView } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRangeText(value: CalendarValue): string {
  if (Array.isArray(value) && value.length === 2) {
    return `${formatYmd(value[0])} ~ ${formatYmd(value[1])}`;
  }
  return '请选择';
}

export function CalendarScene() {
  const [inlineDate, setInlineDate] = useState<CalendarValue>(() => new Date(2026, 11, 9));

  const [singleOpen, setSingleOpen] = useState(false);
  const [singleValue, setSingleValue] = useState<CalendarValue>(() => new Date(2026, 11, 12));

  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeValue, setRangeValue] = useState<CalendarValue>(() => [
    new Date(2026, 11, 10),
    new Date(2026, 11, 16),
  ]);

  return (
    <div>
      <DemoBlock title="内嵌日历视图">
        <div className="leaf-m-demo-card">
          <CalendarView
            value={inlineDate}
            min={new Date(2026, 0, 1)}
            max={new Date(2027, 11, 31)}
            onChange={setInlineDate}
          />
        </div>
        <div className="leaf-m-demo-result">
          当前选中：{inlineDate instanceof Date ? formatYmd(inlineDate) : '未选择'}
        </div>
      </DemoBlock>

      <DemoBlock title="搭配弹出层">
        <DemoGroup>
          <DemoCell
            title="选择单个日期"
            value={singleValue instanceof Date ? formatYmd(singleValue) : '请选择'}
            onClick={() => setSingleOpen(true)}
          />
          <DemoCell
            title="选择日期区间"
            value={formatRangeText(rangeValue)}
            onClick={() => setRangeOpen(true)}
          />
        </DemoGroup>
      </DemoBlock>

      <Calendar
        open={singleOpen}
        onClose={() => setSingleOpen(false)}
        title="选择出发日期"
        value={singleValue}
        min={new Date(2026, 0, 1)}
        max={new Date(2027, 11, 31)}
        onConfirm={setSingleValue}
      />

      <Calendar
        open={rangeOpen}
        onClose={() => setRangeOpen(false)}
        title="活动有效期区间"
        subtitle={(val) =>
          Array.isArray(val)
            ? `已选 ${formatYmd(val[0])} ~ ${formatYmd(val[1])}`
            : '未设置区间时默认长期有效'
        }
        mode="range"
        value={rangeValue}
        min={new Date(2026, 0, 1)}
        max={new Date(2027, 11, 31)}
        allowClear
        clearText="设为长期"
        onConfirm={setRangeValue}
      />
    </div>
  );
}
