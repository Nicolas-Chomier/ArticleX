import { Select } from '@base-ui/react/select';
import styles from './SelectMenu.module.css';

interface SelectMenuProps {
  /** Nom du champ, lu par les lecteurs d'écran. */
  label: string;
  placeholder: string;
  options: readonly string[];
  value: string | null;
  disabled?: boolean;
  onChange: (value: string) => void;
}

/** Liste déroulante (choix unique). */
export function SelectMenu({
  label,
  placeholder,
  options,
  value,
  disabled,
  onChange,
}: SelectMenuProps) {
  return (
    <Select.Root
      value={value}
      disabled={disabled}
      modal={false}
      onValueChange={(next) => next !== null && onChange(next)}
    >
      <Select.Trigger className={styles.trigger} aria-label={label}>
        <Select.Value className={styles.value} placeholder={placeholder} />
        <Select.Icon className={styles.chevron}>
          <svg className={styles.icon} viewBox="0 0 10 10" aria-hidden>
            <path d="M2 3.5l3 3 3-3" />
          </svg>
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          className={styles.positioner}
          sideOffset={6}
          alignItemWithTrigger={false}
        >
          <Select.Popup className={styles.popup}>
            <Select.List className={styles.list}>
              {options.map((option) => (
                <Select.Item key={option} className={styles.item} value={option}>
                  <Select.ItemText className={styles.text}>{option}</Select.ItemText>
                  <Select.ItemIndicator className={styles.check}>
                    <svg className={styles.icon} viewBox="0 0 10 10" aria-hidden>
                      <path d="M1.5 5.5l2.5 2.5 4.5-6" />
                    </svg>
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
