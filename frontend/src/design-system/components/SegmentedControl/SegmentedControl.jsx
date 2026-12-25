import { useRef } from 'react';
import styles from './SegmentedControl.module.css';

const KEY_STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Pilihan tunggal berbentuk pil (radiogroup). Tab masuk ke pilihan aktif, panah berpindah pilihan.
 * `options`: { id, label }[].
 */
export function SegmentedControl({ label, options, selectedId, onSelect }) {
  const buttonRefs = useRef([]);
  const selectedIndex = options.findIndex((option) => option.id === selectedId);

  function moveWithArrows(event) {
    const step = KEY_STEPS[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const nextIndex = (selectedIndex + step + options.length) % options.length;
    onSelect(options[nextIndex].id);
    buttonRefs.current[nextIndex]?.focus();
  }

  return (
    <div
      className={styles.segmentedControl}
      role="radiogroup"
      aria-label={label}
      style={{ '--segment-count': options.length, '--segment-index': selectedIndex }}
      onKeyDown={moveWithArrows}
    >
      {options.map((option, index) => {
        const isSelected = option.id === selectedId;
        return (
          <button
            key={option.id}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            className={styles.option}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
