import { createContext, useContext } from 'react';

type TakeSnapshotFn = () => void;

const UndoRedoContext = createContext<TakeSnapshotFn | null>(null);

export const UndoRedoProvider = UndoRedoContext.Provider;

export function useTakeSnapshot(): TakeSnapshotFn | null {
  return useContext(UndoRedoContext);
}
