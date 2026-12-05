import { NumberFormatter, ScrollArea, Skeleton, useMantineTheme } from "@mantine/core";
import api from "@api/index";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faBoxOpen, faCalendarAlt, faMoneyBill, faReceipt } from "@fortawesome/free-solid-svg-icons";
import { faPlat } from "@icons";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { TextTranslate } from "@components/Shared/TextTranslate";
import i18next from "i18next";
import { TauriTypes } from "$types";
import classes from "./Home.module.css";
import { BarCardChart, BarCardChartProps } from "@components/Shared/BarCardChart";
import { ColorInfo } from "@components/Shared/ColorInfo";
import { TransactionListItem } from "@components/DataDisplay/TransactionListItem";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { BestByCategoryTable } from "@components/DataDisplay/BestByCategoryTable";
import { BarChartFinancialSummary } from "../../components/DataDisplay/BarChartFinancialSummary";

/** Sets the contextual accent (the series colour of the column) on a panel. */
const accentStyle = (accent: string) => ({ "--kf-accent": accent }) as React.CSSProperties;

type StatTileProps = {
  title: string;
  value: number;
  icon: IconDefinition;
  /** Series colour of the column the tile heads. */
  accent: string;
  /** Theme backdrop of the icon well (chartStyles.*.bgColor). */
  iconBackground: string;
  footer: React.ReactNode;
  loading?: boolean;
};

/** Headline readout: caption, big mono figure in platinum, breakdown line underneath. */
function StatTile({ title, value, icon, accent, iconBackground, footer, loading }: StatTileProps) {
  return (
    <section className={`kf-panel ${classes.tile}`} style={accentStyle(accent)}>
      <div className={classes.tileBody}>
        <div className={classes.tileReadout}>
          <span className="kf-label">{title}</span>
          {loading ? (
            <Skeleton className={classes.tileSkeleton} />
          ) : (
            <span className={classes.tileValue} data-negative={value < 0 || undefined}>
              <NumberFormatter thousandSeparator="." decimalSeparator="," value={value} />
              <FontAwesomeIcon icon={faPlat} className={classes.tilePlat} />
            </span>
          )}
        </div>
        <span className={classes.tileIcon} style={{ background: iconBackground }} aria-hidden>
          <FontAwesomeIcon icon={icon} />
        </span>
      </div>
      <div className={classes.tileFoot}>{footer}</div>
    </section>
  );
}

type ChartPanelProps = Pick<BarCardChartProps, "title" | "labels" | "datasets"> & {
  accent: string;
  background: string;
  statistics: TauriTypes.FinancialReport | undefined;
};

/** Chart framed as a panel: title + series key, the chart well, the financial summary strip. */
function ChartPanel({ title, labels, datasets, accent, background, statistics }: ChartPanelProps) {
  return (
    <section className={`kf-panel ${classes.chart}`} style={accentStyle(accent)}>
      <header className={`kf-head ${classes.head}`}>
        <span className={`kf-diamond ${classes.headMark}`} />
        <h2 className="kf-title">{title}</h2>
        <div className={classes.legend}>
          {datasets.map((dataset) => (
            <span key={dataset.label} className={classes.legendKey} style={{ "--_key": dataset.backgroundColor } as React.CSSProperties}>
              {dataset.label}
            </span>
          ))}
        </div>
      </header>
      {/* BarCardChart is shared: here it only draws the chart well, the panel supplies title and footer. */}
      <div className={classes.chartBody}>
        <BarCardChart title={title} labels={labels} chartStyle={{ background, height: "100%" }} datasets={datasets} />
      </div>
      <footer className={classes.chartFoot}>
        <BarChartFinancialSummary statistics={statistics} />
      </footer>
    </section>
  );
}

export default function HomePage() {
  const theme = useMantineTheme();
  const hasAlert = useHasAlert();

  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslatePages(`home.${key}`, { ...context }, i18Key);
  const useTranslateCards = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslate(`cards.${key}`, { ...context }, i18Key);

  const { data: summary, refetch: refetchSummary, isPending } = api.dashboard.summary();
  useTauriEvent(TauriTypes.Events.RefreshTransactions, () => refetchSummary(), [refetchSummary]);

  const chartStyles = theme.other.chartStyles;
  const transactions = summary?.resent_transactions || [];

  return (
    <div className={`kf-grid ${classes.page}`} data-has-alert={hasAlert}>
      <div className={classes.tiles}>
        <StatTile
          title={useTranslateCards("total.title")}
          value={summary?.total.total_profit || 0}
          icon={faMoneyBill}
          accent={chartStyles.total.currentYearLineColor}
          iconBackground={chartStyles.total.bgColor}
          loading={isPending}
          footer={
            <TextTranslate
              i18nKey={useTranslateCards("total.footer")}
              values={{
                sales: summary?.total.sale_count || 0,
                purchases: summary?.total.purchases_count || 0,
                quantity: summary?.total.total_transactions || 0,
                profit_margin: (summary?.total.profit_margin || 0).toFixed(2),
              }}
            />
          }
        />
        <StatTile
          title={useTranslateCards("today.title")}
          value={summary?.today.summary.total_profit || 0}
          icon={faCalendarAlt}
          accent={chartStyles.today.lineColor}
          iconBackground={chartStyles.today.bgColor}
          loading={isPending}
          footer={
            <TextTranslate
              i18nKey={useTranslateCards("today.footer")}
              values={{
                sales: summary?.today.summary.sale_count || 0,
                purchases: summary?.today.summary.purchases_count || 0,
                quantity: summary?.today.summary.total_transactions || 0,
                profit_margin: (summary?.today.summary.profit_margin || 0).toFixed(2),
              }}
            />
          }
        />
        <StatTile
          title={useTranslateCards("best_seller.title")}
          value={summary?.best_seller.total_profit || 0}
          icon={faBoxOpen}
          accent={chartStyles.lastDays.lineColor}
          iconBackground={chartStyles.lastDays.bgColor}
          loading={isPending}
          footer={
            <TextTranslate
              i18nKey={useTranslateCards("best_seller.footer")}
              values={{
                name: summary?.best_seller.properties.item_name || "",
                sales: summary?.best_seller.sale_count || 0,
                purchases: summary?.best_seller.purchases_count || 0,
                quantity: summary?.best_seller.total_transactions || 0,
                profit_margin: (summary?.best_seller.profit_margin || 0).toFixed(2),
              }}
            />
          }
        />
      </div>

      <div className={classes.charts}>
        <ChartPanel
          title={useTranslateCards("total.bar_chart.title")}
          labels={i18next.t("months", { returnObjects: true }) as string[]}
          accent={chartStyles.total.currentYearLineColor}
          background={chartStyles.total.bgColor}
          datasets={[
            {
              label: useTranslateCards("total.bar_chart.datasets.this_year"),
              data: summary?.total.present_year.chart.values || [],
              backgroundColor: chartStyles.total.currentYearLineColor,
            },
            {
              label: useTranslateCards("total.bar_chart.datasets.last_year"),
              data: summary?.total.last_year.chart.values || [],
              backgroundColor: chartStyles.total.lastYearLineColor,
            },
          ]}
          statistics={summary?.total as TauriTypes.FinancialReport}
        />
        <ChartPanel
          title={useTranslateCards("today.bar_chart.title")}
          labels={summary?.today.chart.labels || []}
          accent={chartStyles.today.lineColor}
          background={chartStyles.today.bgColor}
          datasets={[
            {
              label: useTranslateCards("today.bar_chart.datasets.profit"),
              data: summary?.today.chart.values || [],
              backgroundColor: chartStyles.today.lineColor,
            },
          ]}
          statistics={summary?.today.summary as TauriTypes.FinancialReport}
        />
        <ChartPanel
          title={useTranslateCards("recent_days.bar_chart.title", { days: (summary?.recent_days.chart.labels.length || 1) - 1 || 0 })}
          labels={summary?.recent_days.chart.labels || []}
          accent={chartStyles.lastDays.lineColor}
          background={chartStyles.lastDays.bgColor}
          datasets={[
            {
              label: useTranslateCards("recent_days.bar_chart.datasets.profit"),
              data: summary?.recent_days.chart.values || [],
              backgroundColor: chartStyles.lastDays.lineColor,
            },
          ]}
          statistics={summary?.recent_days.summary as TauriTypes.FinancialReport}
        />
      </div>

      <div className={classes.ledgers}>
        <section className={`kf-panel ${classes.ledger}`}>
          <header className={`kf-head ${classes.head}`}>
            <span className={`kf-diamond ${classes.headMark}`} />
            <h2 className="kf-title">{useTranslateCards("last_transaction.title")}</h2>
            <div className={classes.legend}>
              <ColorInfo
                infoProps={{
                  "data-color-mode": "bg",
                  "data-transaction-type": "purchase",
                }}
                text={useTranslateCards("last_transaction.info_box.purchase", { count: summary?.total.purchases_count || 0 })}
              />
              <ColorInfo
                infoProps={{
                  "data-color-mode": "bg",
                  "data-transaction-type": "sale",
                }}
                text={useTranslateCards("last_transaction.info_box.sale", { count: summary?.total.sale_count || 0 })}
              />
            </div>
          </header>
          {isPending && (
            <div className={classes.transactionsLoading}>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} height={44} />
              ))}
            </div>
          )}
          {!isPending && transactions.length === 0 && (
            <div className={`kf-empty ${classes.empty}`}>
              <FontAwesomeIcon icon={faReceipt} size="2x" />
              <span>{useTranslateCards("last_transaction.empty")}</span>
            </div>
          )}
          {!isPending && transactions.length > 0 && (
            <ScrollArea className={classes.transactions} type="auto" scrollbarSize={8}>
              <div className={classes.transactionList}>
                {transactions.map((transaction) => (
                  <TransactionListItem key={transaction.id} transaction={transaction} />
                ))}
              </div>
            </ScrollArea>
          )}
        </section>

        <section className={`kf-panel ${classes.ledger}`}>
          <header className={`kf-head ${classes.head}`}>
            <span className={`kf-diamond ${classes.headMark}`} />
            <h2 className="kf-title">{useTranslateCards("best_by_category.title")}</h2>
          </header>
          <div className={classes.categories}>
            <BestByCategoryTable records={summary?.categories || []} fetching={isPending} />
          </div>
        </section>
      </div>
    </div>
  );
}
