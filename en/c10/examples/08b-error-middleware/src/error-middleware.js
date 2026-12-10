// Match any createAsyncThunk lifecycle, without importing a thunk or reading feature state.
// Track the latest request per action prefix so unrelated operations stay independent.
import {
  isPending,
  isFulfilled,
  isRejected,
  isRejectedWithValue,
} from "@reduxjs/toolkit";
import { errorActions } from "./error-slice.js";
export const createErrorReporter =
  () =>
  ({ dispatch }) => {
    const latest = new Map();
    return (next) => (action) => {
      const result = next(action);
      if (!isPending(action) && !isFulfilled(action) && !isRejected(action))
        return result;
      const operation = action.type.slice(0, action.type.lastIndexOf("/"));
      if (isPending(action)) {
        latest.set(operation, action.meta.requestId);
        dispatch(errorActions.loadStarted());
        return result;
      }
      if (
        action.meta.condition ||
        latest.get(operation) !== action.meta.requestId
      )
        return result;
      latest.delete(operation);
      if (action.meta.aborted) return result;
      if (isFulfilled(action)) {
        dispatch(errorActions.loadSucceeded());
      } else {
        const payload = isRejectedWithValue(action) ? action.payload : null;
        const error = {
          kind:
            payload?.kind ?? (payload !== null ? "application" : "unexpected"),
          code:
            typeof payload === "string"
              ? payload
              : (payload?.code ?? action.error?.code ?? "unexpected"),
          status: payload?.status ?? null,
        };
        dispatch(
          error.kind === "transport"
            ? errorActions.connectionFailed()
            : errorActions.requestFailed(error),
        );
      }
      return result;
    };
  };
