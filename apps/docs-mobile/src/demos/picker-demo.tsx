import {
  Picker,
  type PickerColumn,
  type PickerOptionValue,
  PickerView,
} from '@ifhover/leaf-ui-mobile';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

const cityOptions: PickerColumn = [
  { label: '杭州', value: 'hangzhou' },
  { label: '宁波', value: 'ningbo' },
  { label: '温州', value: 'wenzhou' },
  { label: '绍兴', value: 'shaoxing' },
  { label: '湖州', value: 'huzhou' },
  { label: '嘉兴', value: 'jiaxing' },
];

const disabledCityOptions: PickerColumn = [
  { label: '杭州', value: 'hangzhou', hint: '推荐' },
  { label: '宁波', value: 'ningbo', disabled: true },
  { label: '温州', value: 'wenzhou' },
  { label: '绍兴', value: 'shaoxing' },
  { label: '湖州', value: 'huzhou', disabled: true },
];

const slotColumns: PickerColumn[] = [
  [
    { label: '周一', value: 'mon' },
    { label: '周二', value: 'tue' },
    { label: '周三', value: 'wed' },
    { label: '周四', value: 'thu' },
    { label: '周五', value: 'fri' },
  ],
  [
    { label: '上午', value: 'am' },
    { label: '下午', value: 'pm' },
    { label: '晚上', value: 'night' },
  ],
];

const slotLabelMap: Record<string, string> = {
  mon: '周一',
  tue: '周二',
  wed: '周三',
  thu: '周四',
  fri: '周五',
  am: '上午',
  pm: '下午',
  night: '晚上',
};

const yearColumn: PickerColumn = [
  { label: '2026', value: 2026 },
  { label: '2027', value: 2027 },
  { label: '2028', value: 2028, hint: '闰年' },
];

const monthColumn: PickerColumn = Array.from({ length: 12 }, (_, idx) => ({
  label: String(idx + 1).padStart(2, '0'),
  value: idx + 1,
}));

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function PickerScene() {
  const [inlineValue, setInlineValue] = useState<PickerOptionValue[]>(['hangzhou']);

  const [basicOpen, setBasicOpen] = useState(false);
  const [basicValue, setBasicValue] = useState<PickerOptionValue[]>(['hangzhou']);

  const [disabledOpen, setDisabledOpen] = useState(false);
  const [disabledValue, setDisabledValue] = useState<PickerOptionValue[]>(['hangzhou']);

  const [slotOpen, setSlotOpen] = useState(false);
  const [slotValue, setSlotValue] = useState<PickerOptionValue[]>(['wed', 'pm']);

  const [dateOpen, setDateOpen] = useState(false);
  const [dateValue, setDateValue] = useState<PickerOptionValue[]>([2026, 12, 9]);
  const [draftDate, setDraftDate] = useState<PickerOptionValue[]>([2026, 12, 9]);

  const [loadingOpen, setLoadingOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingValue, setLoadingValue] = useState<PickerOptionValue[]>(['hangzhou']);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [emptyOpen, setEmptyOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const openAsyncPicker = () => {
    if (loadingTimerRef.current !== null) {
      clearTimeout(loadingTimerRef.current);
    }
    setIsLoading(true);
    setLoadingOpen(true);
    loadingTimerRef.current = setTimeout(() => {
      loadingTimerRef.current = null;
      setIsLoading(false);
    }, 1200);
  };

  const activeYear = Number(draftDate[0] ?? 2026);
  const activeMonth = Number(draftDate[1] ?? 12);

  const dateColumns = useMemo<PickerColumn[]>(() => {
    const count = getDaysInMonth(activeYear, activeMonth);
    const dayCol: PickerColumn = Array.from({ length: count }, (_, idx) => ({
      label: String(idx + 1).padStart(2, '0'),
      value: idx + 1,
    }));
    return [yearColumn, monthColumn, dayCol];
  }, [activeYear, activeMonth]);

  const basicLabel = cityOptions.find((item) => item.value === basicValue[0])?.label ?? '';
  const disabledLabel =
    disabledCityOptions.find((item) => item.value === disabledValue[0])?.label ?? '';
  const loadingLabel = cityOptions.find((item) => item.value === loadingValue[0])?.label ?? '';
  const slotLabel = slotValue.map((val) => slotLabelMap[String(val)] ?? String(val)).join(' ');
  const dateLabel = `${dateValue[0]}-${String(dateValue[1]).padStart(2, '0')}-${String(
    dateValue[2],
  ).padStart(2, '0')}`;

  return (
    <>
      <DemoBlock title="基础用法">
        <DemoGroup>
          <PickerView columns={[cityOptions]} value={inlineValue} onChange={setInlineValue} />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="搭配弹出层使用">
        <DemoGroup>
          <DemoCell title="城市" value={String(basicLabel)} onClick={() => setBasicOpen(true)} />
          <DemoCell
            title="禁用选项"
            value={String(disabledLabel)}
            onClick={() => setDisabledOpen(true)}
          />
          <DemoCell title="多列选择" value={slotLabel} onClick={() => setSlotOpen(true)} />
          <DemoCell
            title="级联选择"
            value={dateLabel}
            onClick={() => {
              setDraftDate(dateValue);
              setDateOpen(true);
            }}
          />
          <DemoCell title="加载状态" value={String(loadingLabel)} onClick={openAsyncPicker} />
          <DemoCell title="空数据状态" value="暂无可用" onClick={() => setEmptyOpen(true)} />
        </DemoGroup>
      </DemoBlock>

      <Picker
        open={basicOpen}
        onClose={() => setBasicOpen(false)}
        title="选择城市"
        options={cityOptions}
        value={basicValue}
        onConfirm={setBasicValue}
      />

      <Picker
        open={disabledOpen}
        onClose={() => setDisabledOpen(false)}
        title="选择城市"
        options={disabledCityOptions}
        value={disabledValue}
        onConfirm={setDisabledValue}
      />

      <Picker
        open={slotOpen}
        onClose={() => setSlotOpen(false)}
        title="选择时间"
        columnHeaders={['星期', '时段']}
        columns={slotColumns}
        value={slotValue}
        onConfirm={setSlotValue}
      />

      <Picker
        open={dateOpen}
        onClose={() => setDateOpen(false)}
        title="选择日期"
        columnHeaders={['年', '月', '日']}
        columns={dateColumns}
        value={dateValue}
        onChange={setDraftDate}
        onConfirm={setDateValue}
      />

      <Picker
        open={loadingOpen}
        onClose={() => setLoadingOpen(false)}
        title="选择城市"
        loading={isLoading}
        loadingText="正在拉取城市..."
        options={cityOptions}
        value={loadingValue}
        onConfirm={setLoadingValue}
      />

      <Picker
        open={emptyOpen}
        onClose={() => setEmptyOpen(false)}
        title="选择可用门店"
        options={[]}
        emptyText="暂无可选门店"
        emptyDescription="当前定位区域暂未开通自提点"
      />
    </>
  );
}
