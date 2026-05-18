'use client'

interface TextInputProps {
  label: string
  value: string
  onChange: (v: string) => void
  maxLength: number
  multiline?: boolean
  placeholder?: string
}

export function TextInput({ label, value, onChange, maxLength, multiline, placeholder }: TextInputProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    onChange(e.target.value.replace(/\n/g, ' '))
  }

  const counterClass =
    value.length >= maxLength - 2
      ? 'text-[color:var(--semantic-error)]'
      : value.length >= 25
        ? 'text-[color:var(--text-tertiary)]'
        : 'text-[color:var(--text-disabled)]'

  const inputClass =
    'rounded-md bg-[color:var(--bg-card)] border border-[color:var(--border-default)] focus:border-[color:var(--border-focus)] px-3 py-2 text-sm text-[color:var(--text-primary)] outline-none w-full transition-colors duration-100 placeholder:text-[color:var(--text-disabled)]'

  return (
    <div>
      <label className="block text-xs font-medium text-[color:var(--text-tertiary)] mb-1.5">
        {label}
      </label>
      <div className="relative">
        {multiline ? (
          <textarea
            value={value}
            onChange={handleChange}
            maxLength={maxLength}
            placeholder={placeholder}
            rows={2}
            className={`${inputClass} resize-none pb-5`}
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={handleChange}
            maxLength={maxLength}
            placeholder={placeholder}
            className={`${inputClass} pr-12`}
          />
        )}
        <span
          className={`absolute right-2 bottom-2 text-[10px] pointer-events-none select-none ${counterClass}`}
        >
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  )
}
