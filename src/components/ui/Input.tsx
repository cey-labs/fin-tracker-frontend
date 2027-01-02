import { createContext, ComponentProps, ReactNode, useContext, useId } from 'react';
import { cn } from '../../lib/cn';

export const fieldClasses =
  'w-full box-border bg-surface border-[1.5px] border-line rounded-input px-3 py-2 text-[13px] text-ink ' +
  'focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent-soft ' +
  'disabled:bg-line-soft disabled:text-muted transition-colors';

/** Connects a Field's label and message to the input inside it. */
const FieldContext = createContext<{ id?: string; 'aria-describedby'?: string }>({});

interface InputProps extends ComponentProps<'input'> {
  invalid?: boolean;
}

export function Input({ invalid, className, ...props }: InputProps) {
  const field = useContext(FieldContext);
  const isNumber = props.type === 'number';
  return (
    <input
      {...field}
      aria-invalid={invalid || undefined}
      max={props.type === 'date' ? '9999-12-31' : undefined} // otherwise a year can have 6 digits
      inputMode={isNumber ? 'decimal' : undefined}
      // Scrolling over a focused number input would change the number
      onWheel={isNumber ? (e) => e.currentTarget.blur() : undefined}
      className={cn(fieldClasses, invalid && 'border-danger', className)}
      {...props}
    />
  );
}

interface SelectProps extends ComponentProps<'select'> {
  invalid?: boolean;
}

export function Select({ invalid, className, ...props }: SelectProps) {
  const field = useContext(FieldContext);
  return (
    <select
      {...field}
      aria-invalid={invalid || undefined}
      className={cn(
        fieldClasses,
        'select-arrow appearance-none pr-8',
        invalid && 'border-danger',
        className
      )}
      {...props}
    />
  );
}

interface TextareaProps extends ComponentProps<'textarea'> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  const field = useContext(FieldContext);
  return (
    <textarea
      {...field}
      aria-invalid={invalid || undefined}
      className={cn(fieldClasses, invalid && 'border-danger', className)}
      {...props}
    />
  );
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  /** For several controls under one label, such as a row of buttons. */
  group?: boolean;
  children: ReactNode;
}

export function Field({ label, error, hint, className, group, children }: FieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const describedBy = error || hint ? messageId : undefined;
  const labelClasses = 'block text-[13px] font-semibold mb-1.5';
  const message = (error || hint) && (
    <p id={messageId} className={cn('text-xs mt-1', error ? 'text-danger' : 'text-muted')}>{error || hint}</p>
  );

  if (group) {
    return (
      <div role="group" aria-labelledby={labelId} aria-describedby={describedBy} className={className}>
        <span id={labelId} className={labelClasses}>{label}</span>
        {children}
        {message}
      </div>
    );
  }
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClasses}>{label}</label>
      <FieldContext value={{ id, 'aria-describedby': describedBy }}>{children}</FieldContext>
      {message}
    </div>
  );
}
