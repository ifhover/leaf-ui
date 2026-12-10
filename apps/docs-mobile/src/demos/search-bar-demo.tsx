import { SearchBar, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function SearchBarScene() {
  const toast = useMobileToast();
  const [keyword, setKeyword] = useState('');
  const [fixedKeyword, setFixedKeyword] = useState('杭州西湖');

  return (
    <div>
      <DemoBlock title="基础搜索（聚焦宽度稳固）">
        <div className="leaf-m-demo-white-canvas" style={{ padding: '4px 0' }}>
          <SearchBar
            value={keyword}
            onChange={setKeyword}
            placeholder="搜索组件或城市"
            onSearch={(val) => toast.show(val ? `检索：${val}` : '请输入关键字')}
          />
        </div>
      </DemoBlock>

      <DemoBlock title="输入后在框内展示清除图标与圆角矩形">
        <div className="leaf-m-demo-white-canvas" style={{ padding: '4px 0' }}>
          <SearchBar
            value={fixedKeyword}
            onChange={setFixedKeyword}
            shape="rounded"
            showCancel
            placeholder="输入关键字"
            onSearch={(val) => toast.show(`筛选：${val}`)}
            onClear={() => toast.show('已清空输入')}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
