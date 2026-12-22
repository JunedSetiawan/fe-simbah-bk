"use client";

import {
  useSelect as useRefineSelect,
  type BaseRecord,
  type HttpError,
  type UseSelectProps,
} from "@refinedev/core";

/**
 * Refine core's useSelect (returns `options`), without pagination unless the
 * caller asks for it, as in Refine 4. See ./useSelect.ts for the antd version.
 */
export const useSelect = <
  TQueryFnData extends BaseRecord = BaseRecord,
  TError extends HttpError = HttpError,
  TData extends BaseRecord = TQueryFnData,
>(
  props: UseSelectProps<TQueryFnData, TError, TData>,
) =>
  useRefineSelect<TQueryFnData, TError, TData>({
    ...props,
    pagination: props.pagination ?? { mode: "off" },
  });
