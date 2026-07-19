'use client';

import { useState, useRef } from 'react';
import { generateSampleCsv } from '@/lib/stadium-data';
import { UploadResult, ZoneWithDensity } from '@/types';
import { enrichZones } from '@/lib/crowd-analysis';
import { parseCsv } from '@/lib/csv-parser';

interface Props {
  onUploadComplete: (result: UploadResult) => void;
}

export default function DataUploadPanel({ onUploadComplete }: Props) {
  const [tab, setTab] = useState<'csv' | 'json'>('csv');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [jsonInput, setJsonInput] = useState<string>('');
  const [result, setResult] = useState<UploadResult | null>(null);
  const [previewZones, setPreviewZones] = useState<ZoneWithDensity[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadSampleCsv = () => {
    const content = generateSampleCsv();
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stadium_zones_sample.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const processUpload = async (formData: FormData) => {
    setUploading(true);
    setResult(null);
    setPreviewZones([]);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data: UploadResult = await res.json();
      setResult(data);

      if (data.success) {
        // Show preview by re-parsing the file if we have it
        const file = formData.get('file');
        if (file instanceof Blob) {
          const text = await file.text();
          const parsed = parseCsv(text);
          setPreviewZones(enrichZones(parsed.zones));
        }
      }

      onUploadComplete(data);
    } catch (err) {
      console.error(err);
      setResult({
        success: false,
        zonesLoaded: 0,
        warnings: [],
        errors: ['Failed to upload data. Check network connection.'],
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.size > 2 * 1024 * 1024) {
        setResult({
          success: false,
          zonesLoaded: 0,
          warnings: [],
          errors: ['File too large. Max size is 2MB.'],
        });
        return;
      }
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setResult({
          success: false,
          zonesLoaded: 0,
          warnings: [],
          errors: ['Only .csv files are accepted.'],
        });
        return;
      }
      const formData = new FormData();
      formData.append('file', file);
      processUpload(formData);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      processUpload(formData);
    }
  };

  const handleJsonSubmit = () => {
    try {
      JSON.parse(jsonInput);
      const formData = new FormData();
      formData.append('jsonData', jsonInput);
      processUpload(formData);
    } catch {
      setResult({
        success: false,
        zonesLoaded: 0,
        warnings: [],
        errors: ['Invalid JSON format.'],
      });
    }
  };

  const alertBadge = (level: string) => {
    const styles: Record<string, string> = {
      critical: 'bg-red-900/50 text-red-400',
      warning: 'bg-yellow-900/50 text-yellow-400',
      ok: 'bg-green-900/50 text-green-400',
    };
    return styles[level] || styles['ok'];
  };

  return (
    <div className="bg-[#002a4f] rounded-xl p-6 shadow-xl border border-[#004d8f]/50">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white">Data Upload</h2>
        <button
          onClick={downloadSampleCsv}
          className="text-[#C8A951] text-sm hover:underline font-medium"
        >
          Download Sample CSV
        </button>
      </div>

      <div className="flex border-b border-[#004d8f] mb-6">
        <button
          className={`px-4 py-2 font-medium text-sm transition-colors ${tab === 'csv' ? 'text-[#C8A951] border-b-2 border-[#C8A951]' : 'text-white/60 hover:text-white'}`}
          onClick={() => setTab('csv')}
        >
          CSV Upload
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm transition-colors ${tab === 'json' ? 'text-[#C8A951] border-b-2 border-[#C8A951]' : 'text-white/60 hover:text-white'}`}
          onClick={() => setTab('json')}
        >
          JSON Input
        </button>
      </div>

      {tab === 'csv' ? (
        <div
          className={`border-dashed border-2 rounded-xl p-10 flex flex-col items-center justify-center transition-colors text-center cursor-pointer ${
            isDragging ? 'border-[#C8A951] bg-[#C8A951]/10' : 'border-[#C8A951]/30 hover:border-[#C8A951]/60'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileSelect}
          />
          <div className="text-4xl mb-4">📄</div>
          {uploading ? (
            <div className="text-[#C8A951] font-medium animate-pulse">Uploading...</div>
          ) : (
            <>
              <p className="text-white font-medium mb-1">Drag and drop CSV file here</p>
              <p className="text-white/50 text-sm">or click to browse (max 2MB)</p>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col space-y-4">
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full h-48 bg-[#001a33] border border-[#004d8f] rounded-lg p-4 text-white font-mono text-sm focus:outline-none focus:border-[#C8A951]"
            placeholder='[{ "id": "gate-a", "name": "Gate A", ... }]'
          />
          <button
            onClick={handleJsonSubmit}
            disabled={uploading || !jsonInput.trim()}
            className="bg-[#C8A951] text-[#002a4f] py-2 rounded-lg font-bold disabled:opacity-50 hover:bg-[#C8A951]/90 transition-colors"
          >
            {uploading ? 'Uploading...' : 'Upload JSON'}
          </button>
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          {result.success ? (
            <div className="bg-green-500/20 text-green-400 p-3 rounded-lg border border-green-500/30 font-medium">
              ✅ {result.zonesLoaded} zones loaded — heatmap and alerts updated
            </div>
          ) : (
            <div className="bg-red-500/20 text-red-400 p-3 rounded-lg border border-red-500/30 font-medium">
              ❌ Upload failed. Please fix the errors below.
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="text-red-400 text-sm space-y-1">
              {result.errors.map((err, i) => (
                <div key={`err-${i}`}>• {err}</div>
              ))}
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="text-yellow-400 text-sm space-y-1">
              {result.warnings.map((warn, i) => (
                <div key={`warn-${i}`}>• {warn}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {previewZones.length > 0 && (
        <div className="mt-6 overflow-x-auto bg-[#001a33] rounded-lg border border-[#004d8f]">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-xs uppercase bg-[#004d8f]/50 text-white">
              <tr>
                <th className="px-3 py-2">Zone</th>
                <th className="px-3 py-2">Cap</th>
                <th className="px-3 py-2">Count</th>
                <th className="px-3 py-2">Density%</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {previewZones.map(zone => (
                <tr key={zone.id} className="border-b border-[#004d8f]/30 last:border-0">
                  <td className="px-3 py-2 font-medium text-white">{zone.name}</td>
                  <td className="px-3 py-2">{zone.capacity}</td>
                  <td className="px-3 py-2">{zone.currentCount}</td>
                  <td className="px-3 py-2">{zone.density}%</td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${alertBadge(zone.alertLevel)}`}>
                      {zone.alertLevel.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
