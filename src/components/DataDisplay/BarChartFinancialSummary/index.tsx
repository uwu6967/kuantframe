import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { TauriTypes } from "$types";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { Tooltip } from "@mantine/core";
import { faCartShopping, faHandHoldingDollar, faHandshake, faMoneyBillTrendUp, faSackDollar } from "@fortawesome/free-solid-svg-icons";
import { faMoneyBillTrendDown } from "@icons";
import { TextTranslate } from "../../Shared/TextTranslate";
import classes from "./BarChartFinancialSummary.module.css";

export const BarChartFinancialSummary = ({ statistics }: { statistics: TauriTypes.FinancialReport | undefined }) => {
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`bar_chart_financial_summary.${key}`, { ...context }, i18Key);
  const useTranslateTooltips = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`tooltips.${key}`, { ...context }, i18Key);
  // The tooltip target must be an element that takes a ref, so each icon sits in a span.
  const icon = (tone: string, tooltip: string, definition: IconDefinition) => (
    <Tooltip label={tooltip}>
      <span className={classes.icon} data-tone={tone}>
        <FontAwesomeIcon icon={definition} />
      </span>
    </Tooltip>
  );
  const ExtraComponents = {
    expenseIco: icon("expense", useTranslateTooltips("expense"), faMoneyBillTrendDown),
    revenueIco: icon("revenue", useTranslateTooltips("revenue"), faMoneyBillTrendUp),
    profitIco: icon("profit", useTranslateTooltips("profit"), faSackDollar),
    tradeIco: icon("trades", useTranslateTooltips("trades"), faHandshake),
    purchaseIco: icon("purchases", useTranslateTooltips("purchases"), faCartShopping),
    saleIco: icon("sales", useTranslateTooltips("sales"), faHandHoldingDollar),
  };

  return (
    <div className={classes.root}>
      <div className={classes.line}>
        <TextTranslate
          i18nKey={useTranslate("profit", undefined, true)}
          values={{ expense: statistics?.expenses || 0, revenue: statistics?.revenue || 0, profit: statistics?.total_profit || 0 }}
          components={ExtraComponents}
        />
      </div>
      <div className={classes.line}>
        <TextTranslate
          i18nKey={useTranslate("trades", undefined, true)}
          values={{
            purchases: statistics?.purchases_count || 0,
            sales: statistics?.sale_count || 0,
            trades: (statistics?.sale_count || 0) + (statistics?.purchases_count || 0),
          }}
          components={ExtraComponents}
        />
      </div>
    </div>
  );
};
