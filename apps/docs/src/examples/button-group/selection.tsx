import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { Bold, Italic, Underline } from 'lucide-react';
import { useState } from 'react';

export function ButtonGroupSelection() {
  const [period, setPeriod] = useState('week');
  const [formats, setFormats] = useState<string[]>(['bold']);
  const [pinned, setPinned] = useState(true);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>单选 (value)</span>
      <Flex align="center" wrap>
        <ButtonGroup
          value={period}
          onValueChange={(next) => typeof next === 'string' && setPeriod(next)}
          aria-label="周期切换"
        >
          <ButtonGroupItem value="day">日</ButtonGroupItem>
          <ButtonGroupItem value="week">周</ButtonGroupItem>
          <ButtonGroupItem value="month">月</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>多选 (multiple)</span>
      <Flex align="center" wrap>
        <ButtonGroup
          multiple
          value={formats}
          onValueChange={(next) => Array.isArray(next) && setFormats(next)}
          aria-label="文本格式"
        >
          <ButtonGroupItem value="bold" size="icon" aria-label="加粗">
            <Bold />
          </ButtonGroupItem>
          <ButtonGroupItem value="italic" size="icon" aria-label="斜体">
            <Italic />
          </ButtonGroupItem>
          <ButtonGroupItem value="underline" size="icon" aria-label="下划线">
            <Underline />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>单项 (selected)</span>
      <Flex align="center" wrap>
        <ButtonGroup aria-label="状态开关">
          <ButtonGroupItem selected={pinned} onClick={() => setPinned((prev) => !prev)}>
            固定侧栏
          </ButtonGroupItem>
          <ButtonGroupItem onClick={() => setPinned(false)}>恢复默认</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
    </div>
  );
}
