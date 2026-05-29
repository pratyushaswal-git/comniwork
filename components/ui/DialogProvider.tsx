"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface PromptOptions {
  title: string;
  message?: string;
  label?: string;
  placeholder?: string;
  initialValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

interface DialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export function useDialogs(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error("useDialogs must be used within <DialogProvider>");
  }
  return ctx;
}

type Pending =
  | {
      kind: "confirm";
      options: ConfirmOptions;
      resolve: (value: boolean) => void;
    }
  | {
      kind: "prompt";
      options: PromptOptions;
      resolve: (value: string | null) => void;
    };

export function DialogProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setPending({ kind: "confirm", options, resolve });
      }),
    [],
  );

  const prompt = useCallback(
    (options: PromptOptions) =>
      new Promise<string | null>((resolve) => {
        setValue(options.initialValue ?? "");
        setPending({ kind: "prompt", options, resolve });
      }),
    [],
  );

  const close = useCallback(
    (result: boolean | string | null) => {
      setPending((current) => {
        if (current) {
          if (current.kind === "confirm") {
            current.resolve(result as boolean);
          } else {
            current.resolve(result as string | null);
          }
        }
        return null;
      });
    },
    [],
  );

  const cancel = useCallback(() => {
    close(pending?.kind === "prompt" ? null : false);
  }, [close, pending]);

  const accept = useCallback(() => {
    close(pending?.kind === "prompt" ? value : true);
  }, [close, pending, value]);

  // Focus management: focus the input/confirm button on open, restore on close.
  useEffect(() => {
    if (!pending) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      if (pending.kind === "prompt") {
        inputRef.current?.focus();
        inputRef.current?.select();
      } else {
        confirmRef.current?.focus();
      }
    }, 0);
    return () => {
      clearTimeout(t);
      restoreFocusRef.current?.focus?.();
    };
  }, [pending]);

  // Esc to cancel, Tab trapped within the panel.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [cancel],
  );

  const o = pending?.options;
  const destructive = pending?.kind === "confirm" && pending.options.destructive;

  return (
    <DialogContext.Provider value={{ confirm, prompt }}>
      {children}
      {pending && o && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-900/50 backdrop-blur-sm anim-fade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) cancel();
          }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            aria-describedby={o.message ? "dialog-message" : undefined}
            onKeyDown={onKeyDown}
            className="anim-modal bg-white rounded-2xl shadow-modal w-full max-w-[420px] p-5"
          >
            <h2
              id="dialog-title"
              className="text-base font-bold text-ink-900"
            >
              {o.title}
            </h2>
            {o.message && (
              <p id="dialog-message" className="mt-1.5 text-sm text-ink-500">
                {o.message}
              </p>
            )}

            {pending.kind === "prompt" && (
              <div className="mt-3">
                {pending.options.label && (
                  <label
                    htmlFor="dialog-input"
                    className="block text-xs font-semibold text-ink-700 mb-1"
                  >
                    {pending.options.label}
                  </label>
                )}
                <input
                  id="dialog-input"
                  ref={inputRef}
                  value={value}
                  placeholder={pending.options.placeholder}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      accept();
                    }
                  }}
                  className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                />
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={cancel}
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 transition-colors"
              >
                {o.cancelLabel ?? "Cancel"}
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={accept}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition-colors ${
                  destructive
                    ? "bg-rose-500 hover:bg-rose-600"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {o.confirmLabel ?? (pending.kind === "prompt" ? "Save" : "Confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}
