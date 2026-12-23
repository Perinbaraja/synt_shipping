import React, { useState } from 'react';
import {
  Download,
  FileUp,
  History,
  MessageSquarePlus,
  Paperclip,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useToastStore } from '../../stores/useToastStore';

export interface ProgressUpdateEntry {
  id: string;
  date: string;
  callType: string;
  remarks: string;
  nextFollowupDate: string;
  createdBy: string;
}

export interface AttachmentEntry {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  uploadedBy: string;
  dataUrl?: string;
  previewUrl?: string;
}

export async function filesToAttachmentEntries(
  files: FileList | File[]
): Promise<AttachmentEntry[]> {
  const fileArray = Array.from(files);
  const readAsDataUrl = (file: File): Promise<string | undefined> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(file);
    });

  return Promise.all(
    fileArray.map(async (f, idx) => ({
      id: `att-${Date.now()}-${idx}-${f.name}`,
      fileName: f.name,
      fileSize: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      uploadedBy: 'ADMIN',
      dataUrl: await readAsDataUrl(f),
    }))
  );
}

export interface HistoryAuditEntry {
  id: string;
  field: string;
  oldValue: string;
  newValue: string;
  changedBy: string;
  changedAt: string;
}

interface ProgressUpdatesPanelProps {
  entries: ProgressUpdateEntry[];
  onAdd: (entry: Omit<ProgressUpdateEntry, 'id' | 'createdBy'>) => void;
}

export const ProgressUpdatesPanel: React.FC<ProgressUpdatesPanelProps> = ({
  entries,
  onAdd,
}) => {
  const showToast = useToastStore((s) => s.showToast);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [callType, setCallType] = useState('INITIAL VISIT');
  const [remarks, setRemarks] = useState('');
  const [nextFollowupDate, setNextFollowupDate] = useState('');

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!remarks.trim()) {
      showToast('Please enter follow-up remarks.', 'error');
      return;
    }
    onAdd({ date, callType, remarks: remarks.trim(), nextFollowupDate });
    setRemarks('');
    setNextFollowupDate('');
    showToast('Progress update added successfully.');
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            Call Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            Call Type
          </label>
          <select
            value={callType}
            onChange={(e) => setCallType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="INITIAL VISIT">INITIAL VISIT</option>
            <option value="PHONE CALL">PHONE CALL</option>
            <option value="EMAIL FOLLOWUP">EMAIL FOLLOWUP</option>
            <option value="TEAMS MEETING">TEAMS MEETING</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            Next Follow-up Date
          </label>
          <input
            type="date"
            value={nextFollowupDate}
            onChange={(e) => setNextFollowupDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            ADD FOLLOW-UP
          </button>
        </div>
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
            Remarks *
          </label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter call discussion summary and next action..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[var(--skin-banner)] text-[11px] text-white">
              <th className="px-3 py-2 font-bold">DATE</th>
              <th className="px-3 py-2 font-bold">CALL TYPE</th>
              <th className="px-3 py-2 font-bold">REMARKS</th>
              <th className="px-3 py-2 font-bold">NEXT FOLLOWUP</th>
              <th className="px-3 py-2 font-bold">CREATED BY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                  No progress updates logged yet.
                </td>
              </tr>
            ) : (
              entries.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2">{item.date}</td>
                  <td className="px-3 py-2 font-semibold">{item.callType}</td>
                  <td className="px-3 py-2">{item.remarks}</td>
                  <td className="px-3 py-2">{item.nextFollowupDate || '—'}</td>
                  <td className="px-3 py-2 text-slate-500">{item.createdBy}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface AttachmentsPanelProps {
  attachments: AttachmentEntry[];
  onAdd: (files: FileList | File[]) => void;
  onDelete: (id: string) => void;
  templateName?: string;
}

export const AttachmentsPanel: React.FC<AttachmentsPanelProps> = ({
  attachments,
  onAdd,
  onDelete,
  templateName = 'sales_attachment_template.csv',
}) => {
  const showToast = useToastStore((s) => s.showToast);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const handleDownloadAttachment = (file: AttachmentEntry): void => {
    const sourceUrl = file.dataUrl ?? file.previewUrl;
    if (!sourceUrl) {
      showToast(
        `No file content stored for "${file.fileName}". Please re-upload and save.`,
        'info'
      );
      return;
    }
    const link = document.createElement('a');
    link.href = sourceUrl;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded "${file.fileName}".`);
  };

  const handleDownloadTemplate = (): void => {
    const blob = new Blob(['Reference,Description,Notes\n'], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = templateName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${templateName}".`);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsUploadOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          UPLOAD ATTACHMENT
        </button>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download Template
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[var(--skin-banner)] text-[11px] text-white">
              <th className="px-3 py-2 font-bold">FILE NAME</th>
              <th className="px-3 py-2 font-bold">SIZE</th>
              <th className="px-3 py-2 font-bold">UPLOADED AT</th>
              <th className="px-3 py-2 font-bold">UPLOADED BY</th>
              <th className="px-3 py-2 font-bold">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {attachments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                  No attachments uploaded.
                </td>
              </tr>
            ) : (
              attachments.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50">
                  <td className="flex items-center gap-2 px-3 py-2 font-medium text-slate-800">
                    <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                    {file.fileName}
                  </td>
                  <td className="px-3 py-2">{file.fileSize}</td>
                  <td className="px-3 py-2">{file.uploadedAt}</td>
                  <td className="px-3 py-2">{file.uploadedBy}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadAttachment(file)}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-200"
                      >
                        <Download className="h-3 w-3" />
                        DOWNLOAD
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(file.id);
                          showToast(`Removed "${file.fileName}" from attachments.`);
                        }}
                        className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-[10px] font-bold text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isUploadOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between rounded-t-2xl bg-[var(--skin-banner)] px-5 py-3 text-white">
              <span className="text-xs font-bold">UPLOAD ATTACHMENTS</span>
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedFiles = Array.from(e.dataTransfer.files);
                  if (droppedFiles.length > 0) {
                    onAdd(droppedFiles);
                    setIsUploadOpen(false);
                    showToast('Attachment(s) added. Click Save to keep changes.');
                  }
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:border-[var(--skin-banner)]"
              >
                <FileUp className="h-8 w-8 text-[var(--skin-banner)]" />
                <span className="mt-2 text-xs font-bold text-slate-700">
                  Drag &amp; drop files here or click to browse
                </span>
                <span className="mt-1 text-[11px] text-slate-400">
                  PDF, XLSX, DOCX, PNG, JPG up to 10MB
                </span>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const selectedFiles = e.target.files
                      ? Array.from(e.target.files)
                      : [];
                    if (selectedFiles.length > 0) {
                      onAdd(selectedFiles);
                      e.target.value = '';
                      setIsUploadOpen(false);
                      showToast('Attachment(s) added. Click Save to keep changes.');
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const HistoryAuditPanel: React.FC<{ entries: HistoryAuditEntry[] }> = ({
  entries,
}) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="bg-[var(--skin-banner)] text-[11px] text-white">
          <th className="px-3 py-2 font-bold">FIELD</th>
          <th className="px-3 py-2 font-bold">OLD VALUE</th>
          <th className="px-3 py-2 font-bold">NEW VALUE</th>
          <th className="px-3 py-2 font-bold">CHANGED BY</th>
          <th className="px-3 py-2 font-bold">CHANGED AT</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {entries.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <History className="h-3.5 w-3.5" />
                No audit history recorded yet.
              </span>
            </td>
          </tr>
        ) : (
          entries.map((entry) => (
            <tr key={entry.id} className="hover:bg-slate-50">
              <td className="px-3 py-2 font-semibold">{entry.field}</td>
              <td className="px-3 py-2 text-slate-500">{entry.oldValue || '—'}</td>
              <td className="px-3 py-2 text-slate-800">{entry.newValue}</td>
              <td className="px-3 py-2">{entry.changedBy}</td>
              <td className="px-3 py-2 text-slate-500">{entry.changedAt}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

interface QuickAddModalProps {
  isOpen: boolean;
  title: string;
  placeholder?: string;
  onClose: () => void;
  onAdd: (value: string) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  title,
  placeholder = 'Enter value...',
  onClose,
  onAdd,
}) => {
  const [val, setVal] = useState('');
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-2xl bg-[var(--skin-banner)] px-4 py-3 text-white">
          <span className="text-xs font-bold">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (val.trim()) {
              onAdd(val.trim().toUpperCase());
              setVal('');
              onClose();
            }
          }}
          className="space-y-4 p-4"
        >
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[var(--skin-banner)] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--skin-banner)] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
