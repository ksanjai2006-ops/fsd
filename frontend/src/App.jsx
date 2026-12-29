import React, { useCallback, useEffect, useState } from "react";
import ConfirmDeleteModal from "./components/ConfirmDeleteModal";
import RecordDetailModal from "./components/RecordDetailModal";
import RecordFormModal from "./components/RecordFormModal";
import Sidebar from "./components/Sidebar";
import ToastContainer from "./components/ToastContainer";
import Topbar from "./components/Topbar";
import { useTheme } from "./hooks/useTheme";
import { useToast } from "./hooks/useToast";
import AIAssistant from "./pages/AIAssistant";
import Dashboard from "./pages/Dashboard";
import Records from "./pages/Records";
import Settings from "./pages/Settings";
import { recordsService } from "./services/recordsService";
import { systemService } from "./services/systemService";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { toasts, showToast, removeToast } = useToast();

  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [records, setRecords] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);

  const [viewingRecord, setViewingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [aiFocusRecordId, setAiFocusRecordId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, statusRes] = await Promise.all([
        recordsService.list({ limit: 200 }),
        systemService.getStatus(),
      ]);
      setRecords(recRes.items || []);
      setSystemStatus(statusRes);
    } catch (err) {
      showToast(err.userMessage || "Failed to load application data.", "danger");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (record) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const handleSaveRecord = async (payload) => {
    setSaving(true);
    try {
      if (editingRecord) {
        await recordsService.update(editingRecord.id, payload);
        showToast(`Record #${editingRecord.id} updated.`, "success");
      } else {
        const created = await recordsService.create(payload);
        showToast(`Record #${created.id} created.`, "success");
      }
      setFormOpen(false);
      setEditingRecord(null);
      await loadData();
    } catch (err) {
      showToast(err.userMessage || "Failed to save record.", "danger");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (id) => {
    setDeleting(true);
    try {
      await recordsService.remove(id);
      showToast(`Record #${id} deleted.`, "success");
      setDeletingRecord(null);
      await loadData();
    } catch (err) {
      showToast(err.userMessage || "Failed to delete record.", "danger");
    } finally {
      setDeleting(false);
    }
  };

  const handleAskAIAboutRecord = (record) => {
    setViewingRecord(null);
    setAiFocusRecordId(record.id);
    setActivePage("ai");
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        status={systemStatus}
      />

      <div className="app-main">
        <Topbar
          activePage={activePage}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSidebar={() => setSidebarOpen(true)}
          onRefresh={loadData}
        />

        <main className="p-3 p-md-4 flex-grow-1">
          {activePage === "dashboard" && (
            <Dashboard
              records={records}
              status={systemStatus}
              loading={loading}
              onNavigate={setActivePage}
              onInspectRecord={setViewingRecord}
              onCreateNew={handleOpenCreate}
            />
          )}

          {activePage === "records" && (
            <Records
              records={records}
              loading={loading}
              onCreateNew={handleOpenCreate}
              onEdit={handleOpenEdit}
              onView={setViewingRecord}
              onDelete={setDeletingRecord}
              onAskAI={handleAskAIAboutRecord}
            />
          )}

          {activePage === "ai" && (
            <AIAssistant
              records={records}
              initialFocusRecordId={aiFocusRecordId}
              onClearInitialFocus={() => setAiFocusRecordId(null)}
              onToast={showToast}
            />
          )}

          {activePage === "settings" && (
            <Settings
              status={systemStatus}
              theme={theme}
              onToggleTheme={toggleTheme}
              onRefresh={loadData}
            />
          )}
        </main>
      </div>

      <RecordFormModal
        show={formOpen}
        record={editingRecord}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveRecord}
        submitting={saving}
      />

      <RecordDetailModal
        record={viewingRecord}
        onClose={() => setViewingRecord(null)}
        onAskAI={handleAskAIAboutRecord}
      />

      <ConfirmDeleteModal
        record={deletingRecord}
        onClose={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
