import { Box, Group, Table, Title } from "@mantine/core";
import { TauriTypes } from "$types";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { useEffect, useState } from "react";
import { ApplyFilter, ComplexFilter, Operator } from "@utils/filter.helper";
import { faCoins } from "@fortawesome/free-solid-svg-icons";
import dayjs from "dayjs";
import { DataTableSearch } from "@components/Shared/DataTableSearch";
import { FinancialReportCard } from "@components/Shared/FinancialReportCard";
import { GenerateReport, GenerateYearlyReport } from "./helper";
import ta from "../../../../TradingAnalytics.module.css";
import classes from "../../WFGDPR.module.css";
import i18next from "i18next";
import { useChartPalette } from "../../../../chartTheme";
import { resolveReportYear, YearlyChart } from "../../YearlyChart";

interface TransactionPanelProps {
  value: TauriTypes.WFGDPRAccount | null;
}
interface QueryData {
  query?: string;
  page: number;
  limit: number;
  sort_by: string;
  sort_direction: "asc" | "desc";
  from_date?: string;
  to_date?: string;
}
export const TransactionPanel = ({ value }: TransactionPanelProps) => {
  const palette = useChartPalette();
  const [queryData, setQueryData] = useState<QueryData>({
    page: 1,
    limit: 50,
    sort_by: "date",
    sort_direction: "desc",
  });
  const [showReport, setShowReport] = useState<boolean>(false);
  const [financialReport, setFinancialReport] = useState<TauriTypes.FinancialReport | undefined>(undefined);
  const [financialReportYears, setFinancialReportYears] = useState<Record<string, { total_purchases: number[]; report: TauriTypes.FinancialReport }>>(
    {},
  );
  const [reportYear, setReportYear] = useState<string>(
    financialReportYears ? Object.keys(financialReportYears)[0] : new Date().getFullYear().toString(),
  );

  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.tabs.wfgdpr.transaction.${key}`, { ...context }, i18Key);
  const useTranslateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`columns.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`buttons.${key}`, { ...context }, i18Key);

  const GenerateFilter = (): ComplexFilter => {
    let filter: ComplexFilter = { AND: [], OR: [] };
    if (queryData.query) filter.OR?.push({ "properties.names": { isCaseSensitive: false, [Operator.MATCHES]: queryData.query } });

    return filter;
  };

  useEffect(() => {
    if (!showReport) return;
    let filteredTrades = ApplyFilter(value?.transactions || [], GenerateFilter());
    let report = GenerateReport(filteredTrades);
    setFinancialReport(report);
    setFinancialReportYears(GenerateYearlyReport(filteredTrades));
  }, [showReport]);

  // The report opens on the most recent year until one is picked.
  const years = Object.keys(financialReportYears);
  const year = resolveReportYear(reportYear, years);
  const yearly = year ? financialReportYears[year] : undefined;

  return (
    <Box className={`${ta.view} ${ta.search} ${classes.grid} ${showReport ? ta.scroll : ""}`} data-report={showReport}>
      <DataTableSearch
        className={ta.table}
        striped
        highlightOnHover
        idAccessor={"tradeTime"}
        query={queryData.query}
        hideComponents={showReport ? ["context", "table"] : []}
        onSearchChange={(query) => setQueryData((prev) => ({ ...prev, query }))}
        rightSectionWidth={35 * 1}
        rightSection={
          <Group gap={5}>
            <ActionWithTooltip
              tooltip={useTranslateButtons("show_financial_report_tooltip")}
              color={showReport ? "blue" : "gray"}
              icon={faCoins}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm" }}
              onClick={() => setShowReport((prev) => !prev)}
            />
          </Group>
        }
        records={value?.transactions || []}
        filters={GenerateFilter()}
        sorting={{
          field: queryData.sort_by,
          direction: queryData.sort_direction,
        }}
        columns={[
          {
            accessor: "date",
            title: useTranslateDataGridColumns("date"),
            sortable: true,
            cellsClassName: ta.stamp,
            render: ({ date }) => dayjs(date).format("DD.MM.YYYY HH:mm"),
          },
          {
            accessor: "currency",
            title: useTranslateDataGridColumns("currency"),
            sortable: true,
          },
          {
            accessor: "price",
            title: useTranslateDataGridColumns("price"),
            sortable: true,
            textAlign: "right",
            cellsClassName: ta.num,
          },
          {
            accessor: "account",
            title: useTranslateDataGridColumns("account"),
            sortable: true,
          },
          {
            accessor: "sku",
            title: useTranslateDataGridColumns("sku"),
            sortable: true,
            cellsClassName: `${ta.num} ${ta.numDim}`,
          },
        ]}
      />
      {showReport && (
        <Box className={classes.reportRow}>
          <Box className={classes.reportStack}>
            <Box className={`kf-panel ${ta.panel} ${ta.reportCard}`} data-kf-quiet>
              <FinancialReportCard
                data={financialReport}
                hideComponents={["total_transactions", "trade_count", "revenue", "total_profit", "highest_revenue"]}
                hidePercentBar
              />
            </Box>
            <YearlyChart
              title={useTranslate("yearly_trade_overview.title", { year: year ?? "" })}
              labels={i18next.t("months", { returnObjects: true }) as string[]}
              years={years}
              year={year}
              onYearChange={setReportYear}
              statistics={yearly?.report}
              series={[{ label: useTranslate("yearly_trade_overview.total_purchases"), data: yearly?.total_purchases || [], color: palette.purchase }]}
            />
          </Box>
          <Box className={`kf-panel ${ta.panel}`} data-kf-quiet>
            <Box className={`kf-head ${ta.panelHead}`}>
              <span className="kf-diamond" />
              <Title order={4} className="kf-title">
                {useTranslate("titles.most_purchased_items")}
              </Title>
            </Box>
            <Table.ScrollContainer className={`${ta.rank} ${ta.rankAuto}`} minWidth={"50%"} maxHeight={"calc(100vh - 330px)"}>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{useTranslate("table_headers.item_name")}</Table.Th>
                    <Table.Th>{useTranslate("table_headers.price")}</Table.Th>
                    <Table.Th>{useTranslate("table_headers.quantity")}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {financialReport?.properties?.most_purchased_items.map((item: { name: string; price: number; quantity: number }) => (
                    <Table.Tr key={item.name}>
                      <Table.Td>{item.name}</Table.Td>
                      <Table.Td>{item.price.toFixed(2)}</Table.Td>
                      <Table.Td>{item.quantity}</Table.Td>
                    </Table.Tr>
                  )) || null}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Box>
        </Box>
      )}
    </Box>
  );
};
