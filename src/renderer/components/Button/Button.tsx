import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: 'primary' | 'ghost' | 'danger';
}

export function Button({ variant = 'primary', ...props }: ButtonProps) {
  return <button className={styles.button} data-variant={variant} {...props} />;
}
