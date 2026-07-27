import React, { useState, useEffect } from "react";
import { Card } from "@/src/components/ui/card";
import { store, PortfolioItem } from "@/src/lib/store";
import { supabase } from "@/src/supabaseClient";
import { FileText, Download, FolderOpen } from "lucide-react";

function DownloadableFile({ file }: { file: { name: string; path: string; size: number } }) {
  const [url, setUrl] = useState<string>('');

  useEffect(() => {
    supabase.storage.from("Web Files").createSignedUrl(file.path, 3600).then(({ data }) => {
      if (data?.signedUrl) setUrl(data.signedUrl);
    });
  }, [file.path]);

  return (
    <div className="flex items-center p-3 bg-white hover:bg-slate-50 transition-colors rounded-lg border border-slate-200 shadow-sm group">
      <FileText className="w-8 h-8 text-blue-500 mr-3 shrink-0" />
      <div className="flex-1 min-w-0 mr-4">
        <p className="text-sm font-bold text-slate-700 truncate" title={file.name}>{file.name}</p>
        <p className="text-[10px] text-slate-500 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
      </div>
      {url ? (
        <a 
          href={url} 
          download={file.name}
          className="p-2 bg-blue-50 text-blue-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-600 hover:text-white"
          title="Download File"
        >
          <Download className="w-4 h-4" />
        </a>
      ) : (
        <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
      )}
    </div>
  );
}

export default function EmployeePortfolio() {
  const [items, setItems] = useState<PortfolioItem[]>([]);

  const loadData = async () => {
    setItems(await store.getPortfolioItems());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("store_update", handleUpdate);
    return () => window.removeEventListener("store_update", handleUpdate);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6 max-w-5xl mx-auto w-full">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 rounded-2xl text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-2">
            <FolderOpen className="w-6 h-6 text-blue-200" />
            <h2 className="text-2xl font-bold">Company Portfolio & Resources</h2>
          </div>
          <p className="text-blue-100 max-w-xl">Access the latest company documents, marketing materials, and guides provided by administration.</p>
        </div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
      </div>

      <div className="space-y-6">
        {items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 shadow-sm">
            <FolderOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Resources Available</h3>
            <p className="text-slate-500">The administration hasn't uploaded any portfolio items yet.</p>
          </div>
        ) : (
          items.map(item => (
            <Card key={item.id} className="overflow-hidden border-0 shadow-md">
              <div className="border-b border-slate-100 bg-slate-50/50 p-6">
                <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                {item.description && <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.description}</p>}
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-4">
                  Added on {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="p-6 bg-slate-50">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Attached Files ({item.files.length})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {item.files.map((file, idx) => (
                    <DownloadableFile key={idx} file={file} />
                  ))}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
