import { Button } from '@ifhover/leaf-ui';
import type { SearchButtonProps } from '@rspress/core/theme-original';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDocsLocale } from './i18n';

export function SearchButton({ setFocused }: SearchButtonProps) {
  const { t } = useDocsLocale();
  const [shortcut, setShortcut] = useState<string>();
  useEffect(() => {
    setShortcut(/Mac|iPhone|iPod|iPad/i.test(navigator.platform) ? '⌘K' : 'Ctrl K');
  }, []);

  const ariaLabel = t('搜索文档', 'Search documentation');
  const displayLabel = t('搜索文档', 'Search');
  return (
    <>
      <Button
        className="leaf-docs-search-button"
        variant="outline"
        size="sm"
        aria-label={ariaLabel}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => setFocused(true)}
      >
        <Search aria-hidden="true" />
        <span className="leaf-docs-search-label">{displayLabel}</span>
        <kbd>{shortcut}</kbd>
      </Button>
      <Button
        className="leaf-docs-search-mobile"
        size="icon-sm"
        aria-label={ariaLabel}
        onClick={() => setFocused(true)}
      >
        <Search aria-hidden="true" />
      </Button>
    </>
  );
}
