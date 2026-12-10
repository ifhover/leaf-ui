import { useMobileToast } from '@ifhover/leaf-ui-mobile';
import { useNavigate } from '@rspress/core/runtime';

const MOBILE_MEDIA = '(max-width: 767px)';

/**
 * 统一模板顶部返回行为：
 * 手机独立访问（<= 767px）时返回首页目录；桌面真机舞台中给予轻提示，避免整页文档跳走。
 */
export function useTemplateBack(desktopHint = '已触发返回上一页') {
  const navigate = useNavigate();
  const toast = useMobileToast();

  return () => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(MOBILE_MEDIA).matches
    ) {
      void navigate('/');
      return;
    }
    toast.show(desktopHint);
  };
}
