import { Check } from 'lucide-react';
import {
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { defaultColors } from '../colors';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { FieldScope, useFormField } from '../form/form';
import { InputControl as Input } from '../input/input';
import { classes } from '../shared/classes';
import { ClearButton } from '../shared/clear-button';
import {
  hsvToRgba,
  isLightColor,
  parseColor,
  type RgbaColor,
  rgbaToHex,
  rgbaToHex8,
  rgbaToHslString,
  rgbaToHsv,
  rgbaToRgbString,
} from '../shared/color';
import { FormValue, useFieldValue, useMutedFieldFocus } from '../shared/field';
import {
  FloatingPanel,
  type PopupOptions,
  useFloatingDismiss,
  usePopupState,
} from '../shared/floating';
import type { ControlSize, ControlStatus, FieldVariant } from '../shared/types';
import { TabsControl } from '../tabs/tabs';
import { GradientColorPicker } from './gradient';
import { ColorPickerTrigger } from './trigger';

export interface ColorPreset {
  label: ReactNode;
  colors: readonly string[];
}
export interface ColorPickerProps
  extends Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      'value' | 'defaultValue' | 'onChange' | 'children'
    >,
    PopupOptions {
  children?: ReactElement<
    ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }
  >;
  value?: string;
  defaultValue?: string;
  onChange?: (color: string) => void;
  onChangeComplete?: (color: string) => void;
  format?: 'hex' | 'rgb' | 'hsl';
  defaultFormat?: 'hex' | 'rgb' | 'hsl';
  onFormatChange?: (format: 'hex' | 'rgb' | 'hsl') => void;
  disableAlpha?: boolean;
  showText?: boolean | ((color: string) => ReactNode);
  allowClear?: boolean;
  presets?: readonly ColorPreset[];
  size?: ControlSize;
  variant?: FieldVariant;
  status?: ControlStatus;
  required?: boolean;
  readOnly?: boolean;
  popupWidth?: number | string;
  onOpenChange?: (open: boolean) => void;
  gradient?: boolean;
  mode?: 'solid' | 'gradient';
  open?: boolean;
  defaultOpen?: boolean;
  popupClassName?: string;
  popupStyle?: CSSProperties;
  popupRender?: (content: ReactNode) => ReactNode;
  getPopupContainer?: () => Element | DocumentFragment;
}
type HSV = { h: number; s: number; v: number; a: number };
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const formatItems = ['hex', 'rgb', 'hsl'].map((key) => ({ key, label: key.toUpperCase() }));
export function SolidColorPicker({
  children,
  value,
  defaultValue = defaultColors.light.primary,
  onChange,
  onChangeComplete,
  format: formatProp,
  defaultFormat = 'hex',
  onFormatChange,
  disableAlpha = false,
  showText = false,
  allowClear = false,
  presets,
  size = 'md',
  variant,
  status: statusProp,
  required: requiredProp,
  popupWidth = 280,
  onOpenChange,
  gradient = false,
  mode: _mode,
  open: controlledOpen,
  defaultOpen,
  popupClassName,
  popupStyle,
  popupRender,
  popupPlacement,
  getPopupContainer,
  readOnly,
  disabled: disabledProp,
  name,
  form,
  className,
  style,
  'aria-label': label,
  ...props
}: ColorPickerProps) {
  const { messages } = useLeafConfig();
  const field = useFormField();
  const disabled = disabledProp || field?.disabled || children?.props.disabled;
  const required = requiredProp ?? field?.required;
  const status = statusProp ?? (field?.error ? 'error' : undefined);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLSpanElement>(null);
  useMutedFieldFocus(root, variant);
  const panel = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useFieldValue(value, defaultValue, trigger, form);
  const [internalFormat, setFormat] = useState(defaultFormat);
  const format = formatProp ?? internalFormat;
  const [open, setOpen] = usePopupState(
    disabled || readOnly,
    onOpenChange,
    controlledOpen,
    defaultOpen,
  );
  const id = `${useId()}-color`;
  const fallbackRgba = parseColor(defaultColors.light.primary) ?? { r: 0, g: 122, b: 255, a: 1 };
  const color = parseColor(current || defaultColors.light.primary);
  const hsv = rgbaToHsv(color ?? fallbackRgba);
  const [rememberedHue, setRememberedHue] = useState(hsv.h);
  const [coordinates, setCoordinates] = useState<{ value: string; hsv: HSV }>();
  const parsedCoord = coordinates ? parseColor(coordinates.value) : null;
  const activeHsv = {
    ...(coordinates && parsedCoord && color && rgbaToHex8(parsedCoord) === rgbaToHex8(color)
      ? coordinates.hsv
      : { ...hsv, h: hsv.s === 0 || hsv.v === 0 ? rememberedHue : hsv.h }),
    a: disableAlpha ? 1 : hsv.a,
  };
  const serialize = (next: RgbaColor) => {
    const normalized = disableAlpha ? { ...next, a: 1 } : next;
    return format === 'rgb'
      ? rgbaToRgbString(normalized)
      : format === 'hsl'
        ? rgbaToHslString(normalized)
        : normalized.a < 1
          ? rgbaToHex8(normalized)
          : rgbaToHex(normalized);
  };
  const activeRgba = hsvToRgba(activeHsv);
  const display = current ? serialize(activeRgba) : '';
  const [input, setInput] = useState(display);
  const [invalid, setInvalid] = useState(false);
  const latest = useRef(display);
  useEffect(() => {
    setInput(display);
    setInvalid(false);
  }, [display]);
  const close = () => {
    setOpen(false);
    setInput(display);
    setInvalid(false);
  };
  useFloatingDismiss(open, close, trigger, panel, root);
  const change = (next: HSV, complete = false) => {
    if (disabled || readOnly) return;
    setRememberedHue(next.h);
    const result = serialize(hsvToRgba(next));
    setCoordinates({ value: result, hsv: { ...next, a: disableAlpha ? 1 : next.a } });
    latest.current = result;
    setCurrent(result);
    setInput(result);
    setInvalid(false);
    if (result !== current) onChange?.(result);
    if (complete) onChangeComplete?.(result);
  };
  const chooseText = () => {
    if (input === display) return;
    const next = parseColor(input);
    if (!next) {
      setInvalid(true);
      return;
    }
    change(rgbaToHsv(next), true);
  };
  const areaChange = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    change({
      ...activeHsv,
      s: clamp((event.clientX - rect.left) / rect.width),
      v: clamp(1 - (event.clientY - rect.top) / rect.height),
    });
  };
  const areaKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const next = { ...activeHsv };
    if (event.key === 'ArrowLeft') next.s = clamp(next.s - step);
    else if (event.key === 'ArrowRight') next.s = clamp(next.s + step);
    else if (event.key === 'ArrowUp') next.v = clamp(next.v + step);
    else if (event.key === 'ArrowDown') next.v = clamp(next.v - step);
    else if (event.key === 'Home') next.s = 0;
    else if (event.key === 'End') next.s = 1;
    else return;
    event.preventDefault();
    change(next, true);
  };
  const activeHex8 = rgbaToHex8(activeRgba);
  const previewColor = current ? rgbaToRgbString(activeRgba) : 'transparent';
  const hueColor = rgbaToHex(hsvToRgba({ h: activeHsv.h, s: 1, v: 1, a: 1 }));
  const opaqueColor = rgbaToRgbString({ ...activeRgba, a: 1 });
  const clearable = allowClear && Boolean(current) && !disabled && !readOnly;
  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Pointer events on the outer row forward to the keyboard-accessible trigger button. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: The enclosed native button owns keyboard interaction; this wrapper only extends its hit area. */}
      <span
        ref={root}
        className={classes(
          children ? 'leaf-color-picker-custom-trigger' : 'leaf-color-picker',
          !children && `leaf-color-picker--${size}`,
          className,
        )}
        style={style}
        data-variant={variant}
        data-status={status}
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        data-open={open || undefined}
        data-format={format}
        data-show-text={Boolean(showText) || undefined}
        data-clearable={clearable || undefined}
        onMouseDown={(event) => {
          if (!disabled && event.target === event.currentTarget) event.preventDefault();
        }}
        onClick={(event) => {
          if (disabled || event.defaultPrevented || event.target !== event.currentTarget) return;
          event.preventDefault();
          event.stopPropagation();
          trigger.current?.focus();
          trigger.current?.click();
        }}
      >
        <ColorPickerTrigger
          {...props}
          custom={children}
          triggerRef={trigger}
          type={props.type ?? children?.props.type ?? 'button'}
          form={form}
          id={props.id ?? field?.id}
          className="leaf-color-picker__trigger"
          disabled={disabled}
          aria-label={
            label ?? (field?.labelId || children ? undefined : messages.colorPicker.label)
          }
          aria-labelledby={props['aria-labelledby'] ?? field?.labelId}
          aria-describedby={
            [props['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') || undefined
          }
          aria-invalid={status === 'error' || props['aria-invalid']}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={(event) => {
            props.onClick?.(event);
            if (!event.defaultPrevented) setOpen(!open);
          }}
        >
          <span className="leaf-color-picker__swatch" aria-hidden="true">
            <i style={{ background: previewColor }} />
          </span>
          {showText && (
            <span className="leaf-color-picker__text">
              {typeof showText === 'function'
                ? showText(display)
                : display || messages.colorPicker.label}
            </span>
          )}
        </ColorPickerTrigger>
        {clearable && (
          <ClearButton
            inline={!showText || Boolean(children)}
            alwaysVisible={!showText || Boolean(children)}
            label={messages.colorPicker.clear}
            onClear={() => {
              setCurrent('');
              onChange?.('');
              onChangeComplete?.('');
              trigger.current?.focus();
            }}
          />
        )}
        <FormValue
          value={current}
          name={name}
          form={form}
          disabled={disabled}
          required={required}
          triggerRef={trigger}
        />
      </span>
      <FloatingPanel
        resetSurfaceGeometry
        open={open}
        triggerRef={trigger}
        panelRef={panel}
        className={classes('leaf-floating', 'leaf-color-picker__panel', popupClassName)}
        id={id}
        role="dialog"
        aria-label={messages.colorPicker.label}
        width={popupWidth}
        style={popupStyle}
        render={popupRender}
        placement={popupPlacement}
        container={getPopupContainer}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${messages.colorPicker.saturation} / ${messages.colorPicker.brightness}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(activeHsv.s * 100)}
          aria-valuetext={`${messages.colorPicker.saturation} ${Math.round(activeHsv.s * 100)}%, ${messages.colorPicker.brightness} ${Math.round(activeHsv.v * 100)}%`}
          className="leaf-color-picker__area"
          style={{
            backgroundImage: gradient
              ? `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueColor})`
              : undefined,
            backgroundColor: hueColor,
          }}
          onKeyDown={areaKey}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.focus();
            event.currentTarget.setPointerCapture(event.pointerId);
            areaChange(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) areaChange(event);
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
              onChangeComplete?.(latest.current);
            }
          }}
        >
          <span
            className="leaf-color-picker__handle"
            style={{
              left: `${activeHsv.s * 100}%`,
              top: `${(1 - activeHsv.v) * 100}%`,
              background: opaqueColor,
            }}
          />
        </div>
        <div className="leaf-color-picker__sliders">
          <span
            className="leaf-color-picker__swatch leaf-color-picker__swatch--large"
            aria-hidden="true"
          >
            <i style={{ background: previewColor }} />
          </span>
          <div>
            <input
              type="range"
              className="leaf-color-picker__hue"
              min={0}
              max={359}
              value={Math.round(activeHsv.h)}
              aria-label={messages.colorPicker.hue}
              onChange={(event) => change({ ...activeHsv, h: Number(event.target.value) })}
              onPointerUp={() => onChangeComplete?.(latest.current)}
              onKeyUp={() => onChangeComplete?.(latest.current)}
            />
            {!disableAlpha && (
              <input
                type="range"
                className="leaf-color-picker__alpha"
                min={0}
                max={100}
                value={Math.round(activeHsv.a * 100)}
                aria-label={messages.colorPicker.alpha}
                style={{ '--leaf-alpha-color': opaqueColor } as CSSProperties}
                onChange={(event) => change({ ...activeHsv, a: Number(event.target.value) / 100 })}
                onPointerUp={() => onChangeComplete?.(latest.current)}
                onKeyUp={() => onChangeComplete?.(latest.current)}
              />
            )}
          </div>
        </div>
        <TabsControl
          className="leaf-color-picker__formats"
          aria-label={messages.colorPicker.value}
          type="segmented"
          size="sm"
          block
          overflow={false}
          items={formatItems}
          activeKey={format}
          onChange={(next) => {
            if (next !== 'hex' && next !== 'rgb' && next !== 'hsl') return;
            if (formatProp === undefined) setFormat(next);
            onFormatChange?.(next);
          }}
        />
        <FieldScope>
          <Input
            variant={variant}
            className="leaf-color-picker__input"
            aria-label={messages.colorPicker.value}
            status={invalid ? 'error' : undefined}
            aria-describedby={invalid ? `${id}-error` : undefined}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setInvalid(false);
            }}
            onBlur={chooseText}
            onPressEnter={(event) => {
              event.preventDefault();
              chooseText();
            }}
          />
        </FieldScope>
        {invalid && (
          <span className="leaf-color-picker__error" id={`${id}-error`}>
            {messages.colorPicker.invalid}
          </span>
        )}
        {(
          presets ?? [
            {
              label: messages.colorPicker.presets,
              colors: [
                defaultColors.light.primary,
                '#13a8a8',
                '#1677ff',
                '#7654c6',
                '#ffc53d',
                '#f49b23',
                '#ef5350',
                '#203329',
              ],
            },
          ]
        ).map((group, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: Preset groups are static descriptions supplied by the consumer.
          <div className="leaf-color-picker__presets" key={index}>
            <div className="leaf-color-picker__preset-label">{group.label}</div>
            <div>
              {[...new Set(group.colors)].map((preset) => {
                const parsedPreset = parseColor(preset);
                const selected = parsedPreset !== null && rgbaToHex8(parsedPreset) === activeHex8;
                return (
                  <button
                    type="button"
                    key={preset}
                    className="leaf-color-picker__preset"
                    aria-label={preset}
                    aria-pressed={selected}
                    style={{
                      background: preset,
                      color: !parsedPreset || isLightColor(parsedPreset) ? '#203329' : '#fff',
                    }}
                    onClick={() => parsedPreset && change(rgbaToHsv(parsedPreset), true)}
                  >
                    {selected && <Check size={12} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </FloatingPanel>
    </>
  );
}

export function ColorPicker(rawProps: ColorPickerProps) {
  const props = useComponentProps('ColorPicker', rawProps);
  return props.mode === 'gradient' || props.gradient ? (
    <GradientColorPicker {...props} />
  ) : (
    <SolidColorPicker {...props} />
  );
}
