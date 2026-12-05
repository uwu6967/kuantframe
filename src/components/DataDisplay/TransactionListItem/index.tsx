import { Paper, Text, Tooltip } from "@mantine/core";
import { TauriTypes } from "$types";
import dayjs from "dayjs";
import classes from "./TransactionListItem.module.css";
import { ItemName } from "../ItemName";
import { useTranslateComponent } from "@hooks/useTranslate.hook";

export type TransactionListItemProps = {
  transaction: TauriTypes.TransactionDto;
  orientation?: "horizontal" | "vertical";
};

type TransactionMetrics = {
  sold?: number;
  bought?: number;
  profit?: number;
};

function asFiniteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function getTransactionMetrics(transaction: TauriTypes.TransactionDto): TransactionMetrics {
  const storedPurchase = asFiniteNumber(transaction.properties?.purchase_price);
  const isSale = transaction.transaction_type === "sale";

  if (isSale) {
    const profit = transaction.profit ?? undefined;
    const bought = storedPurchase ?? (profit != null ? transaction.price - profit : undefined);
    return { sold: transaction.price, bought, profit };
  }

  return { bought: transaction.price };
}

function formatProfit(profit: number): string {
  return profit > 0 ? `+${profit}` : `${profit}`;
}

type MetricTone = "positive" | "negative" | "neutral";

function TransactionMetric({
  metric,
  label,
  value,
  tone,
  suffix = "",
}: {
  metric: "sold" | "bought" | "profit";
  label: string;
  value: number | string;
  tone?: MetricTone;
  suffix?: string;
}) {
  return (
    <Tooltip label={label} withArrow>
      <div className={classes.metric} data-metric={metric} data-tone={tone}>
        <Text className={classes.label} span>
          {label}
        </Text>
        <Text className={classes.value} span>
          {value}
          {suffix}
        </Text>
      </div>
    </Tooltip>
  );
}

function TransactionMetricsView({ transaction, compact }: { transaction: TauriTypes.TransactionDto; compact?: boolean }) {
  const soldLabel = useTranslateComponent("transaction_list_item.sold");
  const boughtLabel = useTranslateComponent("transaction_list_item.bought");
  const profitLabel = useTranslateComponent("transaction_list_item.profit");
  const metrics = getTransactionMetrics(transaction);
  const profitTone: MetricTone = metrics.profit == null ? "neutral" : metrics.profit >= 0 ? "positive" : "negative";
  const suffix = compact ? "p" : "";

  return (
    <div className={classes.metrics} data-compact={compact || undefined}>
      {metrics.sold != null && <TransactionMetric metric="sold" label={soldLabel} value={metrics.sold} suffix={suffix} />}
      {metrics.bought != null && <TransactionMetric metric="bought" label={boughtLabel} value={metrics.bought} suffix={suffix} />}
      {metrics.profit != null && (
        <TransactionMetric metric="profit" label={profitLabel} value={formatProfit(metrics.profit)} tone={profitTone} suffix={suffix} />
      )}
    </div>
  );
}

function TransactionDate({ value, inline }: { value: string; inline?: boolean }) {
  const date = dayjs(value);
  return (
    <time className={classes.date} dateTime={date.isValid() ? date.toISOString() : undefined} data-inline={inline || undefined}>
      <span>{date.format("DD/MM/YYYY")}</span>
      <span>{date.format("HH:mm:ss")}</span>
    </time>
  );
}

export function TransactionListItem({ transaction, orientation = "horizontal" }: TransactionListItemProps) {
  return (
    <Paper classNames={{ root: classes.root }} data-transaction-type={transaction.transaction_type} data-orientation={orientation}>
      {orientation === "horizontal" && (
        <div className={classes.row}>
          <div className={classes.name}>
            <ItemName color="dark.0" size="sm" value={transaction} />
          </div>
          <TransactionMetricsView transaction={transaction} />
          <TransactionDate value={transaction.created_at} />
        </div>
      )}
      {orientation === "vertical" && (
        <div className={classes.stack}>
          <div className={classes.name}>
            <ItemName color="dark.0" size="sm" value={transaction} />
          </div>
          <div className={classes.stackFoot}>
            <TransactionMetricsView transaction={transaction} compact />
            <TransactionDate value={transaction.created_at} inline />
          </div>
        </div>
      )}
    </Paper>
  );
}
