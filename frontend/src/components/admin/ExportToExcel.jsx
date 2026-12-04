import React, { useState } from "react";
import * as XLSX from "xlsx";
import { FiDownload } from "react-icons/fi";
import { saveAs } from "file-saver";
import toast from "react-hot-toast";
import api from "../../utils/RoutingApi";


const ExportToExcel = ({ apiUrl, filename, buttonText, className }) => {
  const [loading, setLoading] = useState(false)
  const handleExport = async () => {
    try {
      setLoading(true);

      const response = await api.get(apiUrl, {
        withCredentials: true,
      })

      const data = response.data;

      if (!data || data.length === 0) {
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
<<<<<<< HEAD
      toast.error("Export failed");
=======
      alert("Export failed");
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    } finally {
      setLoading(false);
    }
  }



  return (
    <button
      onClick={handleExport}
      disabled={loading}
      className={`px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl shadow-lg  hover:shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 ${className}`}
    >
      <FiDownload size={18} />
      {loading ? "Exporting..." : buttonText}
    </button>
  )
}

export default ExportToExcel
