import { Box, ScrollArea } from "@mantine/core";
import { TauriTypes } from "$types";
import { useTranslateModals, useTranslatePages } from "@hooks/useTranslate.hook";
import { TransactionListItem } from "@components/DataDisplay/TransactionListItem";
import { FinancialReportCard } from "@components/Shared/FinancialReportCard";
import { DetailsSection } from "../../../ItemDetails/Section";
import classes from "../../../ItemDetails/Details.module.css";

interface Properties {
  last_transactions: TauriTypes.TransactionDto[];
  report: TauriTypes.FinancialReport;
  [key: string]: any;
}

export type AnalyticsTabProps = {
  value: TauriTypes.StockItem<Properties> | TauriTypes.WishListItem<Properties> | undefined;
};

export function AnalyticsTab({ value }: AnalyticsTabProps) {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`item_details.tabs.analytics.${key}`, { ...context }, i18Key);
  if (!value) return <></>;

  const transactions = value.properties.last_transactions || [];
  const emptyLabel = useTranslatePages("home.cards.last_transaction.empty");

  return (
    <Box className={classes.split}>
      <DetailsSection title={useTranslate("titles.last_transactions")} bodyClassName={classes.listBody}>
        <ScrollArea className={classes.listScroll} scrollbarSize={8}>
          {transactions.map((transaction, index) => (
            <TransactionListItem key={index} transaction={transaction} orientation="vertical" />
          ))}
          {transactions.length === 0 && <Box className={`kf-empty ${classes.listEmpty}`}>{emptyLabel}</Box>}
        </ScrollArea>
      </DetailsSection>
      <DetailsSection title={useTranslate("titles.financial_summary")}>
        <FinancialReportCard hideTradeCount data={value.properties.report} />
      </DetailsSection>
    </Box>
  );
}
