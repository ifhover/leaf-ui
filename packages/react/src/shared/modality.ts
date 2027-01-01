const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta']);
const pointerModalities = new WeakMap<Document, boolean>();
const modalityRefs = new WeakMap<Document, number>();
const modalityCleanups = new WeakMap<Document, () => void>();

export function markPointerModality(doc: Document | null | undefined) {
  if (doc) pointerModalities.set(doc, true);
}

export function isPointerModality(doc: Document | null | undefined) {
  return doc ? (pointerModalities.get(doc) ?? false) : false;
}

// 按 Document 引用计数监听最近输入方式，区分指针点击聚焦与键盘聚焦
export function subscribeModality(doc: Document) {
  const count = modalityRefs.get(doc) ?? 0;
  if (count === 0) {
    const onPointer = () => {
      pointerModalities.set(doc, true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (!MODIFIER_KEYS.has(event.key)) pointerModalities.set(doc, false);
    };
    doc.addEventListener('pointerdown', onPointer, true);
    doc.addEventListener('mousedown', onPointer, true);
    doc.addEventListener('keydown', onKey, true);
    modalityCleanups.set(doc, () => {
      doc.removeEventListener('pointerdown', onPointer, true);
      doc.removeEventListener('mousedown', onPointer, true);
      doc.removeEventListener('keydown', onKey, true);
    });
  }
  modalityRefs.set(doc, count + 1);
  return () => {
    const next = (modalityRefs.get(doc) ?? 1) - 1;
    if (next <= 0) {
      modalityRefs.delete(doc);
      modalityCleanups.get(doc)?.();
      modalityCleanups.delete(doc);
      pointerModalities.delete(doc);
    } else {
      modalityRefs.set(doc, next);
    }
  };
}
