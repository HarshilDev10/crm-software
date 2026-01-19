import React, { useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";


const ExportToExcel = ({apiUrl, filename, buttonText }) => {
    const [loading,setLoading] = useState(false)
    const handleExport = async() => {
        try{
            setLoading(true);

            const response = await api.get(apiUrl, {
                withCredentials: true,
            })

            const data = response.data;

            if(!data || data.length === 0){
                toast.error("No data available to export!")
                return;
            }

            //CONVERT JSON TO EXCEL
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

saveAs(blob, `${filename}.xlsx`);
  } catch (error) {
    console.error("Export failed:", error);
    alert("Export failed");
  } finally {
    setLoading(false);
  }
    }

    
    
  return (
    <div>
     <button
      onClick={handleExport}
      disabled={loading}
      className="px-4 py-2 bg-green-200 text-green-700 rounded-lg shadow-sm"
    >
      {loading ? "Exporting..." : buttonText}
    </button>
    </div>
  )
}

export default ExportToExcel
