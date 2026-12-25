import { Slider } from '@base-ui/react/slider';
import { PERIOD_MAX, PERIOD_MIN } from '../../../shared/period';
import { formatPeriod } from '../../lib/functions/format';
import styles from './PeriodSlider.module.css';

interface PeriodSliderProps {
  value: number;
  onChange: (days: number) => void;
}

/** Curseur du nombre de jours à afficher. */
export function PeriodSlider({ value, onChange }: PeriodSliderProps) {
  return (
    <Slider.Root
      className={styles.slider}
      value={value}
      onValueChange={onChange}
      min={PERIOD_MIN}
      max={PERIOD_MAX}
    >
      <Slider.Control className={styles.control}>
        <Slider.Track className={styles.track}>
          <Slider.Indicator className={styles.indicator} />
          <Slider.Thumb
            className={styles.thumb}
            aria-label="Période"
            getAriaValueText={(_formatted, days) => formatPeriod(days)}
          />
        </Slider.Track>
      </Slider.Control>
      <span className={styles.value}>{formatPeriod(value)}</span>
    </Slider.Root>
  );
}
