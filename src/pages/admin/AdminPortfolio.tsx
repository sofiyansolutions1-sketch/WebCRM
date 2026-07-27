import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { store, PortfolioItem } from "@/src/lib/store";
import { supabase } from "@/src/supabaseClient";
import { Trash2, FileText, Upload, Download, Loader2 } from "lucide-react";

export default function AdminPortfolio() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [files, setFiles] = useState<File[]>([]);

  const loadData = async () => {
    setItems(await store.getPortfolioItems());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("store_update", handleUpdate);
    return () => window.removeEventListener("store_update", handleUpdate);
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || files.length === 0) return;
    
    setUploading(true);
    const uploadedFiles: { name: string; path: string; size: number }[] = [];

    try {
      for (const file of files) {
        const ext = file.name.split(".").pop();
        const path = `portfolio/${Date.now()}_${Math.random().toString(36).substring(2, 10)}.${ext}`;
        const { error } = await supabase.storage.from("Web Files").upload(path, file);
        if (!error) {
          uploadedFiles.push({ name: file.name, path, size: file.size });
        } else {
          console.error("Upload error:", error);
        }
      }

      if (uploadedFiles.length > 0) {
        await store.addPortfolioItem({
          title: formData.title,
          description: formData.description,
          files: uploadedFiles,
        });
        setFormData({ title: '', description: '' });
        setFiles([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, files: { path: string }[]) => {
    if (!confirm("Are you sure you want to delete this portfolio item?")) return;
    try {
      const paths = files.map(f => f.path);
      if (paths.length > 0) {
        await supabase.storage.from("Web Files").remove(paths);
      }
      await store.deletePortfolioItem(id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6 max-w-5xl mx-auto w-full">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Portfolio Management</h2>
        <p className="text-sm text-slate-500">Upload and manage documents, presentations, and resources for all employees.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Portfolio Item</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase">Title</label>
              <input
                required
                type="text"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-blue-500 text-sm"
                placeholder="e.g., Q3 Marketing Guidelines"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase">Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-blue-500 text-sm h-24 resize-none"
                placeholder="Details about these documents..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase">Select Files</label>
              <input
                required
                type="file"
                multiple
                onChange={e => {
                  if (e.target.files) {
                    setFiles(Array.from(e.target.files));
                  }
                }}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {files.length > 0 && (
                <p className="text-xs text-slate-500 mt-2">{files.length} file(s) selected.</p>
              )}
            </div>
            <div className="pt-2">
              <Button type="submit" disabled={uploading} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700">
                {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4 mr-2" /> Upload Portfolio Item</>}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Current Portfolio Resources</h3>
        {items.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-medium text-slate-900">No portfolio items yet</p>
            <p className="text-sm text-slate-500">Upload your first item above.</p>
          </div>
        ) : (
          items.map(item => (
            <Card key={item.id} className="overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{item.title}</h4>
                    <p className="text-sm text-slate-500 mt-1">{item.description}</p>
                    <p className="text-xs text-slate-400 mt-2">Added on {new Date(item.createdAt).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id, item.files)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                  {item.files.map((file, idx) => (
                    <div key={idx} className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <FileText className="w-5 h-5 text-blue-500 mr-3 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate" title={file.name}>{file.name}</p>
                        <p className="text-[10px] text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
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
