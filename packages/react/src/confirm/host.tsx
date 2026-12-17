import { CircleX } from 'lucide-react';
import {
  ComponentDefaultsContext,
  type LeafComponentDefaults,
} from '../config-provider/component-defaults';
import { ConfigContext, type LeafConfig } from '../config-provider/context';
import { leafThemeVariables } from '../theme';
import { ConfirmDialog, type ConfirmOptions } from './confirm';
import type { ConfirmRequest, ConfirmStore } from './store';

function createFailureConfirmOptions(
  reason: unknown,
  request: { config: LeafConfig; components?: LeafComponentDefaults },
): ConfirmOptions {
  const detail = reason instanceof Error ? reason.message : reason != null ? String(reason) : '';
  const message = detail.trim();
  const defaults = request.components?.Confirm;
  return {
    className: defaults?.className,
    style: defaults?.style,
    width: defaults?.width,
    initialFocus: defaults?.initialFocus,
    returnFocus: defaults?.returnFocus,
    type: 'danger',
    icon: <CircleX aria-hidden="true" />,
    title: request.config.messages.result.error,
    children: message || undefined,
    showCancel: false,
  };
}

export default function ConfirmHostRenderer({
  store,
  request,
}: {
  store: ConfirmStore;
  request: ConfirmRequest;
}) {
  return (
    <ConfigContext.Provider value={request.config}>
      <ComponentDefaultsContext.Provider value={request.components ?? {}}>
        <div
          className="leaf-confirm-scope"
          lang={request.config.locale}
          data-leaf-theme={request.config.theme.appearance}
          style={leafThemeVariables(request.config.theme)}
        >
          <ConfirmDialog
            key={request.id}
            {...request.options}
            open={request.open}
            onConfirm={async () => {
              await request.options.onConfirm?.();
              store.close(request.id, true);
            }}
            onConfirmError={(reason) =>
              store.fail(request.id, createFailureConfirmOptions(reason, request))
            }
            onClose={() => store.close(request.id, false)}
            afterClose={() => store.remove(request.id)}
          />
        </div>
      </ComponentDefaultsContext.Provider>
    </ConfigContext.Provider>
  );
}
