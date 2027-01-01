import { type Ref, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { isPointerModality, subscribeModality } from './modality';
import type { FieldVariant } from './types';

// 原生文本框点击后也会匹配 :focus-visible。只在获得焦点时判断来源，输入文字时保持原样。
export function useMutedFieldFocus(
  ref: RefObject<HTMLElement | null>,
  variant: FieldVariant | undefined,
) {
  useEffect(() => {
    if (variant !== 'muted') return;
    const field = ref.current?.closest<HTMLElement>('[data-variant="muted"]');
    if (!field) return;
    const doc = field.ownerDocument;
    const unsubscribe = subscribeModality(doc);
    const onFocus = () => field.toggleAttribute('data-pointer-focus', isPointerModality(doc));
    const onPointerDown = () => field.setAttribute('data-pointer-focus', '');
    const onBlur = () => field.removeAttribute('data-pointer-focus');
    field.addEventListener('focusin', onFocus, true);
    field.addEventListener('pointerdown', onPointerDown, true);
    field.addEventListener('focusout', onBlur, true);
    return () => {
      field.removeEventListener('focusin', onFocus, true);
      field.removeEventListener('pointerdown', onPointerDown, true);
      field.removeEventListener('focusout', onBlur, true);
      onBlur();
      unsubscribe();
    };
  }, [ref, variant]);
}

/** React 18 exposes RefObject.current as readonly, although React owns this assignment. */
export function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) (ref as { current: T | null }).current = node;
}

export function useMergedRef<T>(local: RefObject<T | null>, forwarded?: Ref<T>) {
  return useCallback(
    (node: T | null) => {
      assignRef(local, node);
      assignRef(forwarded, node);
    },
    [local, forwarded],
  );
}

/** Keep uncontrolled custom fields aligned with native form reset behavior. */
export function useFieldValue<T>(
  value: T | undefined,
  defaultValue: T,
  ref: RefObject<HTMLElement | null>,
  formId?: string,
) {
  const [internal, setInternal] = useState(defaultValue);
  useEffect(() => {
    const element = ref.current;
    const form =
      (element && 'form' in element
        ? (element as HTMLButtonElement | HTMLInputElement | HTMLTextAreaElement).form
        : element?.closest('form')) ??
      (formId ? (document.getElementById(formId) as HTMLFormElement | null) : null);
    if (!form) return;
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented && value === undefined) setInternal(defaultValue);
      });
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [ref, formId, value, defaultValue]);
  const setValue = (next: T) => {
    if (value === undefined) setInternal(next);
  };
  return [value === undefined ? internal : value, setValue] as const;
}

interface FormValueProps {
  value: string;
  name?: string;
  form?: string;
  disabled?: boolean;
  required?: boolean;
  triggerRef: RefObject<HTMLElement | null>;
}

/** A non-interactive form proxy; custom overlays never use native picker controls. */
export function FormValue({ value, name, form, disabled, required, triggerRef }: FormValueProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previousValue = useRef(value);
  useEffect(() => {
    if (previousValue.current !== value) {
      inputRef.current?.dispatchEvent(new Event('input', { bubbles: true }));
      previousValue.current = value;
    }
  }, [value]);
  return (
    <input
      ref={inputRef}
      type="text"
      className="leaf-form-value"
      aria-hidden="true"
      tabIndex={-1}
      name={name}
      form={form}
      value={value}
      disabled={disabled}
      required={required}
      onChange={() => {}}
      onFocus={() => triggerRef.current?.focus()}
      onInvalid={(event) => {
        event.preventDefault();
        triggerRef.current?.focus();
      }}
    />
  );
}
