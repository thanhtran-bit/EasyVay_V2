import React, { useId } from 'react';
import { digits, dots } from '../utils/format';

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  unit?: string;
  money?: boolean;
  text?: boolean;
  tone?: 'price' | 'green' | 'amber' | 'indigo' | 'red';
  error?: string;
  hint?: string;
  placeholder?: string;
  tour?: string;
  maxLength?: number;
}

const Field: React.FC<Props> = ({ label, value, onChange, unit, money, text, tone, error, hint, placeholder, tour, maxLength }) => {
  const id = useId();
  return (
    <div className={`field ${tone ?? ''} ${error ? 'bad' : ''}`} data-tour={tour}>
      <label htmlFor={id}>{label}</label>
      <div className="box">
        <input
          id={id}
          inputMode={text ? 'text' : money ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={money ? dots(value) : value}
          placeholder={placeholder}
          maxLength={maxLength ?? 14}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
          onChange={(e) => onChange(money ? digits(e.target.value) : e.target.value)}
        />
        {unit && <span>{unit}</span>}
      </div>
      {error ? <p className="err" id={`${id}-e`}>{error}</p> : hint && <p className="mute" id={`${id}-h`}>{hint}</p>}
    </div>
  );
};

interface SliderProps {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  tour?: string;
  hint?: string;
}

export const Slider: React.FC<SliderProps> = ({ label, display, tour, hint, onChange, ...rest }) => {
  const id = useId();
  return (
    <div className="field" data-tour={tour}>
      <label htmlFor={id}>{label} <span>{display}</span></label>
      <input id={id} type="range" {...rest} aria-valuetext={display} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <p className="mute" id={`${id}-h`}>{hint}</p>}
    </div>
  );
};

export default Field;
