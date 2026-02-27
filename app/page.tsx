"use client";
import { useState, useEffect } from 'react';

export default function InvoicePage() {
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFiles() {
      try {
        const res = await fetch('/api/files');
        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          setFiles(data);
          if (data.length > 0) setSelectedFile(data[0]);
        } else {
          // エラーオブジェクトが返ってきた場合にその内容をセット
          setError(data.error || "データの取得に失敗しました");
        }
      } catch (e) {
        setError("ネットワークエラーが発生しました");
      } finally {
        setLoading(false);
      }
    }
    fetchFiles();
  }, []);
  const handleDownload = () => {
    if (!selectedFile) return alert("ファイルを選択してください");
    window.location.href = `/api/download?key=${encodeURIComponent(selectedFile)}`;
  };

  return (
    <div className="p-10 font-sans">
      <h1 className="text-xl font-bold mb-4">AWS 請求書ダウンロード</h1>
      {error && <p className="text-red-500 mb-4">エラー: {error}</p>}

      {loading ? (
        <p>読み込み中...</p>
      ) : (
        <div className="flex gap-2">
          <select
            value={selectedFile}
            onChange={(e) => setSelectedFile(e.target.value)}
            className="border p-2 rounded"
          >
            {files.length > 0 ? (
              files.map((file) => (
                <option key={file} value={file}>{file.split('/').pop()}</option>
              ))
            ) : (
              <option>請求書が見つかりません</option>
            )}
          </select>

          <button
            onClick={handleDownload}
            disabled={!selectedFile}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
          >
            保存
          </button>
        </div>
      )}
    </div>
  );
}