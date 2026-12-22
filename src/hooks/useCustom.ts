"use client";

import { useEffect, useRef } from "react";
import {
  useCustom as useRefineCustom,
  type BaseRecord,
  type CustomResponse,
  type HttpError,
} from "@refinedev/core";

type RefineCustomProps<
  TQueryFnData extends BaseRecord,
  TError extends HttpError,
  TQuery,
  TPayload,
  TData extends BaseRecord,
> = Parameters<
  typeof useRefineCustom<TQueryFnData, TError, TQuery, TPayload, TData>
>[0];

type QueryCallbacks<TData, TError> = {
  onSuccess?: (data: CustomResponse<TData>) => void;
  onError?: (error: TError) => void;
  onSettled?: (
    data: CustomResponse<TData> | undefined,
    error: TError | null,
  ) => void;
};

type UseCustomProps<
  TQueryFnData extends BaseRecord,
  TError extends HttpError,
  TQuery,
  TPayload,
  TData extends BaseRecord,
> = Omit<
  RefineCustomProps<TQueryFnData, TError, TQuery, TPayload, TData>,
  "queryOptions"
> & {
  queryOptions?: NonNullable<
    RefineCustomProps<TQueryFnData, TError, TQuery, TPayload, TData>["queryOptions"]
  > &
    QueryCallbacks<TData, TError>;
};

/**
 * Refine's useCustom, plus the onSuccess / onError / onSettled query callbacks
 * that TanStack Query v5 (Refine 5) removed. Each callback runs once per
 * completed fetch, like it did in Refine 4.
 */
export const useCustom = <
  TQueryFnData extends BaseRecord = BaseRecord,
  TError extends HttpError = HttpError,
  TQuery = unknown,
  TPayload = unknown,
  TData extends BaseRecord = TQueryFnData,
>({
  queryOptions,
  ...props
}: UseCustomProps<TQueryFnData, TError, TQuery, TPayload, TData>) => {
  const { onSuccess, onError, onSettled, ...restQueryOptions } =
    queryOptions ?? {};

  const result = useRefineCustom<TQueryFnData, TError, TQuery, TPayload, TData>({
    ...props,
    queryOptions: restQueryOptions,
  });

  // Keep the latest callbacks without re-running the effects below.
  const callbacks = useRef<QueryCallbacks<TData, TError>>({});
  useEffect(() => {
    callbacks.current = { onSuccess, onError, onSettled };
  });

  const { query } = result;

  useEffect(() => {
    if (query.isSuccess && query.data !== undefined) {
      callbacks.current.onSuccess?.(query.data);
      callbacks.current.onSettled?.(query.data, null);
    }
    // Run once per successful fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.dataUpdatedAt]);

  useEffect(() => {
    if (query.isError && query.error) {
      callbacks.current.onError?.(query.error);
      callbacks.current.onSettled?.(undefined, query.error);
    }
    // Run once per failed fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.errorUpdatedAt]);

  return result;
};
