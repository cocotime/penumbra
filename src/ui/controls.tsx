import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
}

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  const look =
    variant === 'primary'
      ? 'bg-pen text-on-pen hover:opacity-90'
      : 'border border-control bg-surface text-ink hover:border-pen hover:text-pen'
  return (
    <button
      type="button"
      className={`min-h-11 rounded-md px-5 py-2 font-semibold disabled:opacity-50 ${look} ${className}`}
      {...props}
    />
  )
}

export function TextButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`min-h-8 text-left font-medium text-pen underline underline-offset-4 disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (value: number) => void
}

export function Slider({ label, value, display, onChange, ...range }: SliderProps) {
  const id = useId()
  return (
    <div>
      <div className="flex justify-between gap-3">
        <label htmlFor={id}>{label}</label>
        <span className="font-semibold tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        className="block h-8 w-full"
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(e.target.valueAsNumber)}
        {...range}
      />
    </div>
  )
}

interface ChoiceProps<T extends string | number> {
  label: string
  value: T
  options: readonly (readonly [value: T, label: string])[]
  onChange: (value: T) => void
}

/** A few options side by side. Real radio buttons underneath, so arrow keys work. */
export function Choice<T extends string | number>({ label, value, options, onChange }: ChoiceProps<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-1.5">{label}</legend>
      <div className="flex rounded-md border border-control bg-surface p-0.5">
        {options.map(([option, text]) => (
          <label
            key={option}
            className="flex min-h-10 flex-1 items-center justify-center rounded-sm px-2 text-center leading-tight has-checked:bg-pen has-checked:font-semibold has-checked:text-on-pen has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pen"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={option === value}
              onChange={() => onChange(option)}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface ToggleProps {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ label, hint, checked, onChange }: ToggleProps) {
  const hintId = useId()
  return (
    <label className="flex gap-3">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0"
        checked={checked}
        aria-describedby={hintId}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        {label}
        <span id={hintId} className="block text-sm text-muted">
          {hint}
        </span>
      </span>
    </label>
  )
}

/** Title of a step. Receives the focus when the step changes, so screen readers announce it. */
export function StepTitle({ children }: { children: ReactNode }) {
  return (
    <h1 data-step-title tabIndex={-1} className="text-3xl font-bold tracking-tight text-balance outline-none">
      {children}
    </h1>
  )
}
