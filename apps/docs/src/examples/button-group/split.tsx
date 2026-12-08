import { Button, ButtonGroup, ButtonGroupItem, Dropdown, Flex } from '@ifhover/leaf-ui';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function ButtonGroupSplit() {
  const [result, setResult] = useState('');

  return (
    <Flex direction="column" gap="sm" align="start">
      <Flex align="center" gap={12} wrap>
        <ButtonGroup variant="solid" aria-label="保存操作组">
          <Button onClick={() => setResult('已保存')}>保存</Button>
          <Dropdown
            items={[
              { key: 'copy', label: '保存副本', onClick: () => setResult('副本已保存') },
              { key: 'draft', label: '存为草稿', onClick: () => setResult('草稿已保存') },
            ]}
          >
            <Button size="icon" aria-label="更多保存方式">
              <ChevronDown />
            </Button>
          </Dropdown>
        </ButtonGroup>
        <ButtonGroup attached={false} defaultValue="list" aria-label="独立卡片按钮">
          <ButtonGroupItem value="list">列表</ButtonGroupItem>
          <ButtonGroupItem value="board">看板</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      {result && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          {result}
        </span>
      )}
    </Flex>
  );
}
