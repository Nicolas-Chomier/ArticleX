import { Checkbox } from '@base-ui/react/checkbox';
import { CheckboxGroup } from '@base-ui/react/checkbox-group';
import styles from './CheckboxPicker.module.css';

interface CheckboxPickerProps<Id extends string> {
  /** Nom du groupe, lu par les lecteurs d'écran. */
  label: string;
  options: readonly { id: Id; label: string; hint?: string }[];
  value: Id[];
  onChange: (value: Id[]) => void;
}

/** Liste de cases à cocher (choix multiple). */
export function CheckboxPicker<Id extends string>({
  label,
  options,
  value,
  onChange,
}: CheckboxPickerProps<Id>) {
  return (
    <CheckboxGroup
      className={styles.group}
      value={value}
      // Les valeurs viennent toujours de `options`.
      onValueChange={(next) => onChange(next as Id[])}
      aria-label={label}
    >
      {options.map((option) => (
        <label key={option.id} className={styles.option}>
          <Checkbox.Root className={styles.checkbox} value={option.id}>
            <Checkbox.Indicator className={styles.indicator}>
              <svg className={styles.icon} viewBox="0 0 10 10" aria-hidden>
                <path d="M1.5 5.5l2.5 2.5 4.5-6" />
              </svg>
            </Checkbox.Indicator>
          </Checkbox.Root>
          {option.label}
          {option.hint && <span className={styles.hint}>{option.hint}</span>}
        </label>
      ))}
    </CheckboxGroup>
  );
}
