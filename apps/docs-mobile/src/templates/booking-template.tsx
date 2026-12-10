import {
  ActionBar,
  Button,
  Calendar,
  type CalendarValue,
  CheckList,
  CheckListItem,
  type CheckListValue,
  DatePicker,
  Form,
  FormGroup,
  FormItem,
  Input,
  NavBar,
  Popup,
  Result,
  Selector,
  type SelectorOption,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { useState } from 'react';
import { useTemplateBack } from './use-template-back';
import './templates.scss';

type RoomType = 'sea-king' | 'terrace-twin' | 'suite';

const roomOptions: readonly SelectorOption<RoomType>[] = [
  { label: '海景大床', value: 'sea-king', description: '¥820/晚' },
  { label: '露台双床', value: 'terrace-twin', description: '¥960/晚' },
  { label: '静谧套房', value: 'suite', description: '¥1,380/晚' },
];

const roomPriceMap: Record<RoomType, number> = {
  'sea-king': 820,
  'terrace-twin': 960,
  suite: 1380,
};

const addonPriceMap: Record<string, number> = {
  breakfast: 120,
  lateCheckout: 80,
  airport: 160,
};

function formatShortDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}月${d}日`;
}

function formatTime(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function BookingTemplateScene() {
  const toast = useMobileToast();
  const handleBack = useTemplateBack();

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [dateRange, setDateRange] = useState<[Date, Date]>(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 2);
    return [start, end];
  });

  const [arrivalOpen, setArrivalOpen] = useState(false);
  const [arrivalTime, setArrivalTime] = useState<Date>(() => {
    const d = new Date();
    d.setHours(15, 0, 0, 0);
    return d;
  });

  const [guestName, setGuestName] = useState('林清禾');
  const [guestCount, setGuestCount] = useState('2 位成人');
  const [roomType, setRoomType] = useState<RoomType[]>(['sea-king']);
  const [addons, setAddons] = useState<CheckListValue[]>(['breakfast']);
  const [feeOpen, setFeeOpen] = useState(false);
  const [booked, setBooked] = useState(false);

  const nights = Math.max(
    1,
    Math.round((dateRange[1].getTime() - dateRange[0].getTime()) / (24 * 60 * 60 * 1000)),
  );
  const activeRoom = roomType[0] ?? 'sea-king';
  const roomSubtotal = roomPriceMap[activeRoom] * nights;
  const addonSubtotal = addons.reduce<number>(
    (sum, key) => sum + (addonPriceMap[String(key)] ?? 0),
    0,
  );
  const totalAmount = roomSubtotal + addonSubtotal;

  if (booked) {
    return (
      <div className="leaf-m-tpl">
        <div className="leaf-m-tpl__top">
          <NavBar title="预约确认" safeAreaInsetTop onBack={() => setBooked(false)} />
        </div>
        <div className="leaf-m-demo-scroll-pane">
          <div className="leaf-m-tpl-result-wrap">
            <Result
              status="success"
              title="房间预约已锁定"
              description={`入住时段：${formatShortDate(dateRange[0])} - ${formatShortDate(dateRange[1])}（${nights} 晚）`}
              extra={
                <Button variant="secondary" onClick={() => setBooked(false)}>
                  返回修改行程
                </Button>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="leaf-m-tpl">
      <div className="leaf-m-tpl__top">
        <NavBar title="行程预约" safeAreaInsetTop onBack={handleBack} />
      </div>

      <div className="leaf-m-demo-scroll-pane">
        <div className="leaf-m-tpl-booking__banner">
          <img
            src={withBase('/artworks/artwork-coast.png')}
            alt="云栖海湾设计酒店"
            className="leaf-m-tpl-booking__banner-img"
          />
          <div className="leaf-m-tpl-booking__banner-scrim">
            <h2 className="leaf-m-tpl-booking__hotel">云栖海湾设计酒店</h2>
            <p className="leaf-m-tpl-booking__hotel-sub">
              海景南岸度假区 · 可免费退改至入住当天 18:00
            </p>
          </div>
        </div>

        <Form surface="white">
          <FormGroup title="入住日期与联系人">
            <FormItem label="入住日期" onClick={() => setCalendarOpen(true)}>
              {formatShortDate(dateRange[0])} 至 {formatShortDate(dateRange[1])} · {nights} 晚
            </FormItem>
            <FormItem label="预计到店" onClick={() => setArrivalOpen(true)}>
              {formatTime(arrivalTime)} 左右
            </FormItem>
            <FormItem label="入住人">
              <Input value={guestName} onChange={setGuestName} placeholder="填写入住人姓名" />
            </FormItem>
            <FormItem label="同行人数">
              <Input value={guestCount} onChange={setGuestCount} placeholder="例如 2 位成人" />
            </FormItem>
          </FormGroup>

          <FormGroup title="选择房型">
            <div style={{ padding: 12 }}>
              <Selector
                options={roomOptions}
                value={roomType}
                columns={3}
                onChange={(nextVal) => {
                  if (nextVal.length > 0) setRoomType(nextVal);
                }}
              />
            </div>
          </FormGroup>

          <FormGroup title="可选增值服务">
            <CheckList multiple surface="white" inset={false} value={addons} onChange={setAddons}>
              <CheckListItem
                value="breakfast"
                title="双人海景早餐"
                description="每日 07:30 - 10:30"
                extra="¥120"
              />
              <CheckListItem value="lateCheckout" title="延迟至 14:00 退房" extra="¥80" />
              <CheckListItem
                value="airport"
                title="专车接机服务"
                description="机场直达酒店"
                extra="¥160"
              />
            </CheckList>
          </FormGroup>
        </Form>
      </div>

      <ActionBar
        extra={
          <div className="leaf-m-tpl-booking__price-wrap">
            <span className="leaf-m-tpl-booking__price">¥{totalAmount.toLocaleString()}</span>
            <button
              type="button"
              className="leaf-m-tpl-booking__detail-btn"
              onClick={() => setFeeOpen(true)}
            >
              费用明细
            </button>
          </div>
        }
      >
        <Button
          onClick={() => {
            setBooked(true);
            toast.success('预约已提交');
          }}
        >
          提交预约
        </Button>
      </ActionBar>

      <Calendar
        open={calendarOpen}
        mode="range"
        title="选择入住与离店日期"
        value={dateRange}
        onClose={() => setCalendarOpen(false)}
        onConfirm={(nextVal: CalendarValue) => {
          if (Array.isArray(nextVal) && nextVal.length === 2) {
            setDateRange(nextVal);
          }
          setCalendarOpen(false);
        }}
      />

      <DatePicker
        open={arrivalOpen}
        title="选择预计到店时间"
        precision="time"
        minuteStep={15}
        value={arrivalTime}
        onClose={() => setArrivalOpen(false)}
        onConfirm={(nextDate) => {
          setArrivalTime(nextDate);
          setArrivalOpen(false);
        }}
      />

      <Popup open={feeOpen} position="bottom" round onClose={() => setFeeOpen(false)}>
        <div className="leaf-m-tpl-booking__popup">
          <h3 className="leaf-m-tpl-booking__popup-title">费用明细</h3>
          <div className="leaf-m-tpl-booking__fee-row">
            <span className="leaf-m-tpl-booking__fee-muted">
              房费（{roomOptions.find((r) => r.value === activeRoom)?.label} × {nights} 晚）
            </span>
            <span>¥{roomSubtotal.toLocaleString()}</span>
          </div>
          <div className="leaf-m-tpl-booking__fee-row">
            <span className="leaf-m-tpl-booking__fee-muted">增值服务（{addons.length} 项）</span>
            <span>¥{addonSubtotal.toLocaleString()}</span>
          </div>
          <div className="leaf-m-tpl-booking__fee-row" style={{ fontWeight: 600 }}>
            <span>预计合计</span>
            <span style={{ color: 'var(--leaf-m-primary)' }}>¥{totalAmount.toLocaleString()}</span>
          </div>
          <div style={{ marginTop: 14 }}>
            <Button block variant="secondary" onClick={() => setFeeOpen(false)}>
              知道了
            </Button>
          </div>
        </div>
      </Popup>
    </div>
  );
}
