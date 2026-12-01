/** A few choices in a row; the chosen one is circled by hand (journal look). 44px tall. */
export default function Segmented<T extends string>({ label, value, onChange, options, small }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; small?: boolean }) {
  return (
    <div className="flex gap-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-11 flex-1 rounded-[48%_52%_50%_46%] border-[1.5px] transition ${small ? 'text-[15px]' : 'text-lg'} ${value === o.id ? 'border-pen font-bold text-pen' : 'border-transparent text-pencil'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
