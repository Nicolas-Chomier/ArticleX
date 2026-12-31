import styles from './SearchField.module.css';

interface SearchFieldProps {
  /** Ce qu'on cherche, lu par les lecteurs d'écran. */
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <input
      type="search"
      className={styles.field}
      aria-label={label}
      placeholder="Rechercher"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
