import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, CircleCheck } from "lucide-react";

export default function OfferDropdown({ label, icon: Icon, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const id = useId();
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    menu.current.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  }

  function handleKey(event) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!open) return setOpen(true);
    const items = Array.from(menu.current.children);
    const index = items.indexOf(document.activeElement);
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    items[next[event.key]].focus();
  }

  return (
    <div
      ref={root}
      className="relative w-full min-w-0 sm:w-60"
      onKeyDown={handleKey}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={label + " · " + selected?.label}
        aria-haspopup="menu"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-12 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-[#475467] transition-colors hover:border-red-200 aria-expanded:border-gray-950 aria-expanded:ring-4 aria-expanded:ring-red-50 aria-expanded:inset-ring aria-expanded:inset-ring-gray-950"
      >
        <Icon size={17} className="text-[#e31927]" />
        <span className="truncate">{selected?.label}</span>
        <ChevronDown size={17} className={`ml-auto text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={label}
          className="absolute top-[calc(100%+8px)] left-0 z-30 max-h-[45dvh] w-full space-y-1 overflow-y-auto overscroll-contain rounded-xl border border-[#e7e9ee] bg-white p-1.5 shadow-xl shadow-gray-900/10"
        >
          {options.map(({ value: key, label: text, icon: OptionIcon, count }) => (
            <button
              key={key}
              type="button"
              role="menuitemradio"
              tabIndex={-1}
              aria-checked={key === value}
              onClick={() => {
                onChange(key);
                close();
              }}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-[#475467] transition-colors hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none! aria-checked:bg-red-50 aria-checked:font-medium aria-checked:text-[#e31927]"
            >
              <OptionIcon size={17} />
              <span className="flex-1">{text}</span>
              {count != null && <span className="text-xs tabular-nums">{count}</span>}
              {key === value && <CircleCheck size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
