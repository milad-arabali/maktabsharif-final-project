import { Row, RowData } from "@tanstack/react-table";
import { Dispatch, SetStateAction } from "react";
import { TableSettings } from "@/components/shared/table/TableSettings.tsx";
import { ItemViewType } from "@/components/shared/table/ItemViewTypeSelect.tsx";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    deleteRow?: (row: Row<TData>) => void;
    deleteRows?: (rows: Row<TData>[]) => void;
    resetPasswordRow?: (row: Row<TData>) => void;
    revokeSessionRow?: (row: Row<TData>) => Promise<void> | void;
    acceptsRows?: (row: Row<TData>) => Promise<void> | void;
    cancelRows?: (row: Row<TData>) => Promise<void> | void;
    refreshOrders?: () => Promise<void> | void;
    updateData?: (rowIndex: number, columnId: string, value: unknown) => void;
    setTableSettings?: Dispatch<SetStateAction<TableSettings>>;
    setToolbarFilters?: Dispatch<SetStateAction<string[] | undefined>>;
    setViewType?: Dispatch<SetStateAction<ItemViewType>>;
  }

  interface TableState {
    tableSettings?: TableSettings;
    toolbarFilters?: string[];
    viewType?: ItemViewType;
  }

  interface ColumnDefBase<TData extends RowData, TValue = unknown> {
    isHiddenColumn?: boolean;
    label?: string;
    filterColumn?: string;
    options?: any[];
  }
}
