import { DatePicker, DatePickerView } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatYm(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatHm(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

function formatHms(date: Date): string {
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${formatHm(date)}:${s}`;
}

function formatDateTime(date: Date): string {
  return `${formatYmd(date)} ${formatHm(date)}`;
}

export function DatePickerScene() {
  const [inlineDate, setInlineDate] = useState<Date>(() => new Date(2026, 11, 9));

  const [dayOpen, setDayOpen] = useState(false);
  const [dayValue, setDayValue] = useState<Date>(() => new Date(2026, 11, 9));

  const [monthOpen, setMonthOpen] = useState(false);
  const [monthValue, setMonthValue] = useState<Date>(() => new Date(2026, 5, 1));

  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [dateTimeValue, setDateTimeValue] = useState<Date>(() => new Date(2026, 11, 9, 14, 30));

  const [timeOpen, setTimeOpen] = useState(false);
  const [timeValue, setTimeValue] = useState<Date>(() => new Date(2026, 11, 9, 9, 30));

  const [timeSecondOpen, setTimeSecondOpen] = useState(false);
  const [timeSecondValue, setTimeSecondValue] = useState<Date>(
    () => new Date(2026, 11, 9, 18, 20, 45),
  );

  return (
    <div>
      <DemoBlock title="基础内嵌">
        <div className="leaf-m-demo-card">
          <DatePickerView
            value={inlineDate}
            min={new Date(2024, 0, 1)}
            max={new Date(2030, 11, 31)}
            onChange={setInlineDate}
          />
        </div>
        <div className="leaf-m-demo-result">当前选中：{formatYmd(inlineDate)}</div>
      </DemoBlock>

      <DemoBlock title="搭配弹出层与精度">
        <DemoGroup>
          <DemoCell
            title="选择年月日"
            value={formatYmd(dayValue)}
            onClick={() => setDayOpen(true)}
          />
          <DemoCell
            title="选择年月"
            value={formatYm(monthValue)}
            onClick={() => setMonthOpen(true)}
          />
          <DemoCell
            title="日期时间"
            value={formatDateTime(dateTimeValue)}
            onClick={() => setDateTimeOpen(true)}
          />
          <DemoCell
            title="选择时间（时分）"
            value={formatHm(timeValue)}
            onClick={() => setTimeOpen(true)}
          />
          <DemoCell
            title="选择时间（时分秒）"
            value={formatHms(timeSecondValue)}
            onClick={() => setTimeSecondOpen(true)}
          />
        </DemoGroup>
      </DemoBlock>

      <DatePicker
        open={dayOpen}
        onClose={() => setDayOpen(false)}
        title="选择日期"
        value={dayValue}
        min={new Date(2020, 0, 1)}
        max={new Date(2032, 11, 31)}
        onConfirm={setDayValue}
      />

      <DatePicker
        open={monthOpen}
        onClose={() => setMonthOpen(false)}
        title="选择年月"
        precision="month"
        value={monthValue}
        min={new Date(2022, 0, 1)}
        max={new Date(2030, 11, 31)}
        onConfirm={setMonthValue}
      />

      <DatePicker
        open={dateTimeOpen}
        onClose={() => setDateTimeOpen(false)}
        title="预约时间"
        subtitle="以 15 分钟为最小间隔"
        precision="minute"
        minuteStep={15}
        value={dateTimeValue}
        min={new Date(2026, 0, 1, 8, 0)}
        max={new Date(2027, 11, 31, 22, 0)}
        onConfirm={setDateTimeValue}
      />

      <DatePicker
        open={timeOpen}
        onClose={() => setTimeOpen(false)}
        title="选择时间"
        subtitle="营业时段 08:00 - 21:30"
        precision="time"
        value={timeValue}
        min={new Date(2026, 0, 1, 8, 0)}
        max={new Date(2026, 0, 1, 21, 30)}
        onConfirm={setTimeValue}
      />

      <DatePicker
        open={timeSecondOpen}
        onClose={() => setTimeSecondOpen(false)}
        title="精确时间"
        precision="time-second"
        value={timeSecondValue}
        onConfirm={setTimeSecondValue}
      />
    </div>
  );
}
