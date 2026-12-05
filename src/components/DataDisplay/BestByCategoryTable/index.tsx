import { Image, Text, NumberFormatter } from "@mantine/core";
import { DataTable } from "mantine-datatable";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { TauriTypes } from "$types";
import classes from "./BestByCategoryTable.module.css";

export type BestByCategoryTableProps = {
  records?: TauriTypes.FinancialCategoryReport[];
  /** Shows the loader instead of the empty state while the records are being fetched. */
  fetching?: boolean;
};

export const BestByCategoryTable = ({ records = [], fetching }: BestByCategoryTableProps) => {
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`best_by_category_table.${key}`, { ...context }, i18Key);

  return (
    <DataTable
      className={classes.table}
      records={records}
      fetching={fetching}
      idAccessor="properties.name"
      highlightOnHover
      verticalSpacing={6}
      columns={[
        {
          accessor: "name",
          title: useTranslate("datatable.columns.name"),
          titleClassName: classes.nameColumn,
          cellsClassName: classes.nameColumn,
          render: ({ properties }) => (
            <div className={classes.name}>
              <span className={classes.icon}>
                <Image src={properties.icon} fallbackSrc="/question.png" h={22} w={22} fit="contain" />
              </span>
              <Text className={classes.label} span>
                {properties.name}
              </Text>
            </div>
          ),
        },
        {
          accessor: "revenue",
          title: useTranslate("datatable.columns.revenue"),
          textAlign: "right",
          render: ({ revenue }) => <NumberFormatter className={classes.num} thousandSeparator="." decimalSeparator="," value={revenue} />,
        },
        {
          accessor: "expense",
          title: useTranslate("datatable.columns.expense"),
          textAlign: "right",
          render: ({ expenses }) => <NumberFormatter className={classes.num} thousandSeparator="." decimalSeparator="," value={expenses} />,
        },
        {
          accessor: "profit",
          title: useTranslate("datatable.columns.profit"),
          textAlign: "right",
          render: ({ total_profit }) => (
            <NumberFormatter
              className={classes.num}
              data-tone={total_profit > 0 ? "positive" : "negative"}
              thousandSeparator="."
              decimalSeparator=","
              value={total_profit}
            />
          ),
        },
        {
          accessor: "profit_margin",
          title: useTranslate("datatable.columns.profit_margin"),
          titleClassName: classes.wrapTitle,
          textAlign: "right",
          render: ({ profit_margin }) => <NumberFormatter className={classes.num} decimalScale={2} suffix=" %" value={profit_margin} />,
        },
        {
          accessor: "quantity",
          title: useTranslate("datatable.columns.quantity"),
          textAlign: "right",
          render: ({ total_transactions }) => (
            <NumberFormatter className={classes.num} data-tone="strong" thousandSeparator="." decimalSeparator="," value={total_transactions} />
          ),
        },
      ]}
    />
  );
};
