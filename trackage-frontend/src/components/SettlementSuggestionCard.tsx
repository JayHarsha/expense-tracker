import { useState, type FormEvent } from 'react';
import { extractErrorMessage } from '../lib/apiClient';
import type { SettlementSuggestion } from '../types';

export function SettlementSuggestionCard({
  suggestion,
  onRecord,
}: {
  suggestion: SettlementSuggestion;
  onRecord: (amount: number) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remaining = Math.round((suggestion.amount - Number(amount)) * 100) / 100;
  const valid = Number(amount) > 0 && remaining >= 0;

  const onOpen = () => {
    setAmount(suggestion.amount.toFixed(2));
    setError(null);
    setOpen(true);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setError(null);
    setRecording(true);
    try {
      await onRecord(Number(amount));
      setOpen(false);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not record the payment'));
    } finally {
      setRecording(false);
    }
  };

  return (
    <div className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 dark:border-brand-800 dark:bg-brand-900/20">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm">
          <span className="font-semibold">{suggestion.fromUserName}</span> pays{' '}
          <span className="font-semibold">{suggestion.toUserName}</span>{' '}
          <span className="font-semibold">${suggestion.amount.toFixed(2)}</span>
        </p>
        {!open && (
          <button
            type="button"
            onClick={onOpen}
            className="shrink-0 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Mark settled
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={onSubmit} className="mt-3 space-y-2">
          <label className="block text-xs text-slate-500 dark:text-slate-400">
            Amount paid back
            <input
              autoFocus
              required
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              max={suggestion.amount}
              value={amount}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
          <p className={`text-xs ${remaining < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
            {remaining < 0
              ? `That's more than the $${suggestion.amount.toFixed(2)} owed.`
              : remaining === 0
                ? 'This settles the full amount.'
                : `$${remaining.toFixed(2)} will still be owed.`}
          </p>
          {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={recording || !valid}
              className="flex-1 rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {recording ? 'Recording…' : 'Record payment'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={recording}
              className="rounded-md px-3 py-2 text-sm text-slate-500 hover:text-slate-800 disabled:opacity-50 dark:hover:text-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
