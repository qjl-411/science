import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PdfViewer = ({ pdfUrl, onPdfLoaded}) => {
  const [localPdfUrl, setLocalPdfUrl] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  console.log("pdfUrl", pdfUrl);



  const fetchPdf = async () => {
    setLoading(true);
    setError(null);

    try {
      // 使用 Axios 获取 PDF，指定 responseType 为 blob
      // let response
      // if (typeof pdfUrl !== "undefined") {
      //   console.log("use pdfUrl")
      //    response = await axios.get(`/api/pdf/${pdfUrl}`, {
      //     responseType: "blob",
      //   });
      // }
      // if (typeof path !== "undefined") {
      //   console.log("use path")
      //
      //   response = await axios.get(`/api/pdf/data/papers/${path}`, {
      //     responseType: "blob",
      //   });
      // }

       const response = await axios.get(`/api/pdf/${pdfUrl}`, {
          responseType: "blob",
        });
      // 创建 Blob 对象
      const blob = new Blob([response.data], { type: "application/pdf" });

      // 创建 Blob URL
      const url = URL.createObjectURL(blob);

      // 保存 Blob 对象，以便后续下载使用
      setPdfBlob(blob);
      setLocalPdfUrl(url);

      // 将 Blob 对象传递给父组件
      onPdfLoaded(blob);

      setLoading(false);
    } catch (err) {
      console.error("Error fetching PDF:", err);
      setError(err.message || "Failed to load PDF");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!pdfUrl) {
      setLocalPdfUrl(null);
      setPdfBlob(null);
      return;
    }
    fetchPdf();

    // 清理函数：组件卸载时撤销对象 URL
    return () => {
      if (localPdfUrl) {
        URL.revokeObjectURL(localPdfUrl);
      }
    };
  }, [pdfUrl]);

  return (
    <div className="border rounded-lg p-4 bg-muted/30">
      <h4 className="text-sm font-semibold text-muted-foreground mb-2">Paper Preview</h4>
      <div className="aspect-[3/4] bg-muted rounded-md flex items-center justify-center">
        {localPdfUrl ? (
          <object
            data={localPdfUrl}
            type="application/pdf"
            className="w-full h-full rounded-md"
          />
        ) : (
          <p>加载中...</p>
        )}
      </div>
    </div>
  );
};

export default PdfViewer;
