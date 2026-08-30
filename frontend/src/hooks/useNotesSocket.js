import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from '../api/socket';

// Connects to Socket.IO once the user is authenticated, and calls
// onNotesChanged whenever the backend emits a 'notes:changed' event
// (e.g. from another tab/device). Keeps things simple by just
// triggering a refetch rather than trying to merge partial state.
export function useNotesSocket(onNotesChanged) {
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    socket.on('notes:changed', () => {
      onNotesChanged();
    });

    return () => {
      socket.off('notes:changed');
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
