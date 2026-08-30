import { useEffect, useRef, useState } from 'react';
import * as notesApi from '../api/notesApi';

const AUTO_SAVE_DELAY_MS = 5000;

export function useAutoSave(noteId, content) {
  const [status, setStatus] = useState('idle'); // idle | saving | saved | error
  const timerRef = useRef(null);
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (!noteId) return;

    // Skip auto-save on initial mount (nothing changed yet)
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      try {
        setStatus('saving');
        await notesApi.saveDraft(noteId, content);
        setStatus('saved');
      } catch {
        setStatus('error');
      }
    }, AUTO_SAVE_DELAY_MS);

    return () => clearTimeout(timerRef.current);
  }, [content, noteId]);

  return status;
}
