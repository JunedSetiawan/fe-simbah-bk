"use client";

import { useSelect as useRefineSelect } from "@refinedev/antd";
import type { BaseRecord, HttpError, UseSelectProps } from "@refinedev/core";

/**
 * Refine's antd useSelect, but without pagination unless the caller asks for
 * it. Refine 4 loaded every option by default; Refine 5 sends _start/_end,
 * which cut the options to the first 10 and broke resources that carry their
 * own query string (e.g. "regulations?type=Pelanggaran").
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
