import React, { createContext, useContext, useState } from "react";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [uploadedData, setUploadedData] = useState([]);
  const [summary, setSummary] = useState(null);

  const setData = (cleaned, summaryData) => {
    setUploadedData(cleaned);
    setSummary(summaryData);
  };

  return (
    <DataContext.Provider value={{ uploadedData, summary, setData }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
