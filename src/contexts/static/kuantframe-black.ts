import { TauriTypes, UserStatus } from "$types";

/** Kuantframe's default theme: true black surfaces with bright accents. */
export const kuantframeBlackTheme = {
  name: "Kuantframe Black",
  author: "Kuantframe",
  iconBase64: "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAByElEQVR4nO2bMXICMQxFnQwNt6JiUtJwCE7EIdKkzFBxK8pQidl17LXWSPprW7+CAWzr6ZkdmHUInrHzUfOh4/H0J70QidxuP6vrYX9gq0XnwoXBelNc/P3+W7Mm9RwOX7PnHAiLb5gWvtWic5nCWALxmXuh5eJDmK95afsmAbRePIUDIWtAPECrKdXwDwCR6qF4CtWSsmAGoMfiKTkIi1tghDgAetCz/pTUNnAD0AtABw7gfH1A54cDQAcKgLqPtMANQE0cdx1lgRuAmDTXbYQFboD1hKUuW1sAN+D7sofObwqA211LC6AGUPeRFpgBWNtVKwtgBsRdR1lgAqC2mxYWQAzIdRthAfwyiI46gHc11t4G5gaUNLfeBqoApLqnaYGpAdzuWlqgBkC6a1oWmBmwtqtWFqgA0OqWxrgmBtR208ICcQDa123p8dUNeLeL2hbsJAdLdUfDiPP1IQbGfwtIDWT9Z6bUfMMbIPYdgP53tzbDG+AA0AtA5wWA7qiObznvKVTb9O5xNwC9AHRmAHreBin9Q0gY0COEXPEhFLZADxBKNSQBTEm1DIFzbihrQOsQuIem/Ngcd/ChD07G2SqMmqOzntHzBNOTvzfl62HNAAAAAElFTkSuQmCC",
  properties: {
    colors: {
      dark: ["#e4e4e7", "#a1a1aa", "#7c7c86", "#5a5a63", "#3a3a41", "#26262b", "#141417", "#0a0a0c", "#050506", "#000000"],
    } as { [key: string]: string[] },
    other: {
      logoColor: "#5b9dff",
      positiveColor: "#3ddc84",
      negativeColor: "#ff5c6c",
      profit: "#b38cff",
      userStatus: {
        [UserStatus.Online]: "#3ddc84",
        [UserStatus.Invisible]: "#ff5c6c",
        [UserStatus.Ingame]: "#b38cff",
      },
      transactionType: {
        [TauriTypes.TransactionType.Purchase]: "#ff5c6c",
        [TauriTypes.TransactionType.Sale]: "#3ddc84",
        [TauriTypes.TransactionType.Trade]: "#5b9dff",
      },
      stockStatus: {
        [TauriTypes.StockStatus.Pending]: "#b38cff",
        [TauriTypes.StockStatus.Live]: "#3ddc84",
        [TauriTypes.StockStatus.ToLowProfit]: "#ffd166",
        [TauriTypes.StockStatus.NoSellers]: "#ff9f43",
        [TauriTypes.StockStatus.NoBuyers]: "#f78fb3",
        [TauriTypes.StockStatus.InActive]: "#ff5c6c",
        [TauriTypes.StockStatus.SMALimit]: "#5b9dff",
        [TauriTypes.StockStatus.OrderLimit]: "#2ed3c6",
        [TauriTypes.StockStatus.Overpriced]: "#ff5c6c",
        [TauriTypes.StockStatus.Underpriced]: "#ff9f43",
        [TauriTypes.StockStatus.MaxPriceDrop]: "#f78fb3",
      },
      alertType: {
        error: "#ff5c6c",
        warning: "#ff9f43",
        info: "#5b9dff",
        success: "#3ddc84",
      },
      itemType: {
        [TauriTypes.TransactionItemType.Item]: "#5b9dff",
        [TauriTypes.TransactionItemType.Riven]: "#b38cff",
      },
      chartStyles: {
        total: {
          bgColor: "#0a0a0c",
          lastYearLineColor: "#2ed3c6",
          currentYearLineColor: "#5b9dff",
        },
        today: {
          bgColor: "#0a0a0c",
          lineColor: "#b38cff",
        },
        lastDays: {
          bgColor: "#0a0a0c",
          lineColor: "#3ddc84",
        },
      },
      riven: {},
    },
  } as Record<string, any>,
};
