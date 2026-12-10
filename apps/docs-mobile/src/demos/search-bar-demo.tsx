import { SearchBar, type SearchBarScopeOption, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { ScanLine } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const SCOPE_OPTIONS: SearchBarScopeOption[] = [
  { value: 'tradeNo', label: '订单号', placeholder: '请输入订单号或交易流水' },
  { value: 'productName', label: '商品名称', placeholder: '请输入商品关键词' },
  { value: 'buyer', label: '买家', placeholder: '请输入买家手机号或昵称' },
];

export function SearchBarScene() {
  const toast = useMobileToast();
  const [keyword, setKeyword] = useState('');
  const [scopedKeyword, setScopedKeyword] = useState('');
  const [scope, setScope] = useState<string | number>('tradeNo');
  const [actionKeyword, setActionKeyword] = useState('');
  const [fixedKeyword, setFixedKeyword] = useState('杭州西湖');

  const activeScopeLabel = SCOPE_OPTIONS.find((item) => item.value === scope)?.label ?? '订单号';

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

      <DemoBlock title="框内前置选项（点击弹出 Picker）">
        <div className="leaf-m-demo-white-canvas" style={{ padding: '4px 0' }}>
          <SearchBar
            value={scopedKeyword}
            onChange={setScopedKeyword}
            showCancel
            scopeTitle="选择查找维度"
            scopeOptions={SCOPE_OPTIONS}
            scopeValue={scope}
            onScopeChange={(nextVal, option) => {
              setScope(nextVal);
              toast.show(`已切换为「${option?.label ?? nextVal}」`);
            }}
            onSearch={(val) =>
              toast.show(val ? `按${activeScopeLabel}检索：${val}` : `请输入${activeScopeLabel}`)
            }
          />
        </div>
      </DemoBlock>

      <DemoBlock title="框内尾图标与外部固定操作按钮">
        <div className="leaf-m-demo-white-canvas" style={{ padding: '4px 0' }}>
          <SearchBar
            value={actionKeyword}
            onChange={setActionKeyword}
            showCancel
            placeholder="输入商品条码或名称"
            suffix={
              <button
                type="button"
                aria-label="扫一扫"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  padding: 0,
                  border: 0,
                  background: 'transparent',
                  color: 'var(--leaf-m-text-muted)',
                  cursor: 'pointer',
                }}
                onClick={() => toast.show('打开扫一扫')}
              >
                <ScanLine size={16} aria-hidden="true" />
              </button>
            }
            action={
              <button
                type="button"
                style={{
                  padding: '4px 2px',
                  border: 0,
                  background: 'transparent',
                  color: 'var(--leaf-m-primary)',
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
                onClick={() =>
                  toast.show(actionKeyword ? `搜索：${actionKeyword}` : '请输入搜索内容')
                }
              >
                搜索
              </button>
            }
            onSearch={(val) => toast.show(val ? `搜索：${val}` : '请输入搜索内容')}
          />
        </div>
      </DemoBlock>

      <DemoBlock title="圆角矩形与只读点击跳转">
        <div
          className="leaf-m-demo-white-canvas"
          style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '6px 0' }}
        >
          <SearchBar
            value={fixedKeyword}
            onChange={setFixedKeyword}
            shape="rounded"
            showCancel
            placeholder="输入关键字"
            onSearch={(val) => toast.show(`筛选：${val}`)}
            onClear={() => toast.show('已清空输入')}
          />

          <SearchBar
            readOnly
            placeholder="点击跳转独立搜索页"
            onClick={() => toast.show('跳转至独立搜索页')}
          />
        </div>
      </DemoBlock>
    </div>
  );
}
