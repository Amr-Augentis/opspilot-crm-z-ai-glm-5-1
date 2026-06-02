import { useState, useMemo } from "react";
import { useApp } from "../hooks/useAppStore";

interface ValidationError {
  row: number;
  errors: string[];
}

export default function ImportExport() {
  const { getFilteredContacts, importContacts, currentUserId, currentRole } = useApp();
  const contacts = getFilteredContacts();

  const [csvText, setCsvText] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [imported, setImported] = useState(0);
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");

  const [exportSearch, setExportSearch] = useState("");
  const [exportStatus, setExportStatus] = useState("all");
  const [exportRisk, setExportRisk] = useState("all");

  const exportFiltered = useMemo(() => {
    return contacts.filter((c) => {
      if (exportSearch && !c.name.toLowerCase().includes(exportSearch.toLowerCase()) && !c.company.toLowerCase().includes(exportSearch.toLowerCase())) return false;
      if (exportStatus !== "all" && c.status !== exportStatus) return false;
      if (exportRisk === "high" && (c.risk_score ?? 0) < 60) return false;
      if (exportRisk === "medium" && ((c.risk_score ?? 0) < 30 || (c.risk_score ?? 0) >= 60)) return false;
      if (exportRisk === "low" && (c.risk_score ?? 0) >= 30) return false;
      return true;
    });
  }, [contacts, exportSearch, exportStatus, exportRisk]);

  const OWNER_IDS_MAP: Record<string, string> = {
    admin: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    manager: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    rep: "c3d4e5f6-a7b8-9012-cdef-123456789012",
  };
  const OWNER_NAMES_MAP: Record<string, string> = {
    admin: "Alex Rivera",
    manager: "Jordan Kim",
    rep: "Sam Chen",
  };

  const handleValidate = () => {
    const errors: ValidationError[] = [];
    const lines = csvText.trim().split("\n");
    if (lines.length === 0) {
      setValidationErrors([{ row: 0, errors: ["CSV is empty"] }]);
      return;
    }

    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const nameIdx = header.indexOf("name");
    const companyIdx = header.indexOf("company");

    if (nameIdx === -1) errors.push({ row: 0, errors: ["Missing 'name' column"] });
    if (companyIdx === -1) errors.push({ row: 0, errors: ["Missing 'company' column"] });

    if (nameIdx === -1 || companyIdx === -1) {
      setValidationErrors(errors);
      return;
    }

    const emailIdx = header.indexOf("email");
    const phoneIdx = header.indexOf("phone");
    const statusIdx = header.indexOf("status");
    const sourceIdx = header.indexOf("source");
    const valueIdx = header.indexOf("value");

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const rowErrors: string[] = [];

      if (!cols[nameIdx] || cols[nameIdx].length === 0) rowErrors.push("Name is required");
      if (!cols[companyIdx] || cols[companyIdx].length === 0) rowErrors.push("Company is required");
      if (statusIdx !== -1 && cols[statusIdx] && !["lead", "active", "at_risk", "closed"].includes(cols[statusIdx])) {
        rowErrors.push(`Invalid status: ${cols[statusIdx]}. Must be lead, active, at_risk, or closed`);
      }
      if (emailIdx !== -1 && cols[emailIdx] && !cols[emailIdx].includes("@")) {
        rowErrors.push("Invalid email format");
      }
      if (valueIdx !== -1 && cols[valueIdx] && isNaN(Number(cols[valueIdx]))) {
        rowErrors.push("Value must be a number");
      }

      if (rowErrors.length > 0) {
        errors.push({ row: i + 1, errors: rowErrors });
      }
    }

    setValidationErrors(errors);
  };

  const handleImport = () => {
    handleValidate();

    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return;

    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const nameIdx = header.indexOf("name");
    const companyIdx = header.indexOf("company");
    const emailIdx = header.indexOf("email");
    const phoneIdx = header.indexOf("phone");
    const statusIdx = header.indexOf("status");
    const sourceIdx = header.indexOf("source");
    const valueIdx = header.indexOf("value");

    if (nameIdx === -1 || companyIdx === -1) return;

    const validContacts: Omit<import("../types").Contact, "id" | "created_at" | "risk_score">[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const name = cols[nameIdx] || "";
      const company = cols[companyIdx] || "";
      if (!name || !company) continue;

      const statusVal = statusIdx !== -1 && cols[statusIdx] && ["lead", "active", "at_risk", "closed"].includes(cols[statusIdx])
        ? cols[statusIdx] as "lead" | "active" | "at_risk" | "closed"
        : "lead" as const;
      const emailVal = emailIdx !== -1 && cols[emailIdx] && cols[emailIdx].includes("@") ? cols[emailIdx] : "";
      const phoneVal = phoneIdx !== -1 && cols[phoneIdx] ? cols[phoneIdx] : "";
      const valueVal = valueIdx !== -1 && cols[valueIdx] && !isNaN(Number(cols[valueIdx])) ? Number(cols[valueIdx]) : 0;
      const sourceVal = sourceIdx !== -1 && cols[sourceIdx] ? cols[sourceIdx] : "import";

      validContacts.push({
        owner_id: OWNER_IDS_MAP[currentRole] || currentUserId,
        owner_name: OWNER_NAMES_MAP[currentRole] || "Current User",
        team: currentRole === "admin" ? "leadership" : "growth",
        name,
        company,
        email: emailVal,
        phone: phoneVal,
        status: statusVal,
        source: sourceVal,
        value: valueVal,
        last_contacted_at: new Date().toISOString().split("T")[0],
        next_step: "",
      });
    }

    if (validContacts.length > 0) {
      importContacts(validContacts);
      setImported(validContacts.length);
      setCsvText("");
      setValidationErrors([]);
    }
  };

  const handleExport = () => {
    const header = "name,company,email,phone,status,source,value,last_contacted_at,risk_score";
    const rows = exportFiltered.map((c) =>
      `${c.name},${c.company},${c.email},${c.phone},${c.status},${c.source},${c.value},${c.last_contacted_at || ""},${c.risk_score ?? 0}`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opspilot-contacts-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1">
        <button
          onClick={() => setActiveTab("import")}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === "import" ? "bg-accent-100 text-accent-700" : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Import
        </button>
        <button
          onClick={() => setActiveTab("export")}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === "export" ? "bg-accent-100 text-accent-700" : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Export
        </button>
      </div>

      {activeTab === "import" && (
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">CSV Import</h3>
            <p className="text-xs text-gray-500 mb-3">
              Paste CSV with columns: name, company, email, phone, status, source, value. Name and company are required.
            </p>
            <textarea
              className="input-field font-mono text-xs"
              rows={8}
              placeholder="name,company,email,phone,status,source,value&#10;Jane Doe,Acme Corp,jane@acme.com,555-0101,active,website,50000"
              value={csvText}
              onChange={(e) => { setCsvText(e.target.value); setImported(0); setValidationErrors([]); }}
              aria-label="CSV content to import"
            />
            <div className="flex gap-2 mt-3">
              <button onClick={handleValidate} className="btn-secondary text-sm">Validate</button>
              <button onClick={handleImport} className="btn-primary text-sm">Validate & Import</button>
            </div>
          </div>

          {imported > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3">
              <p className="text-sm text-green-800 font-medium">Successfully imported {imported} contact{imported !== 1 ? "s" : ""}</p>
            </div>
          )}

          {validationErrors.length > 0 && (
            <div className="card p-4">
              <h3 className="text-sm font-semibold text-red-700 mb-2">Validation Errors</h3>
              <div className="space-y-2">
                {validationErrors.map((err, i) => (
                  <div key={i} className="bg-red-50 border border-red-200 rounded-md p-2">
                    <p className="text-xs font-medium text-red-800">
                      {err.row === 0 ? "Header" : `Row ${err.row}`}
                    </p>
                    {err.errors.map((e, j) => (
                      <p key={j} className="text-xs text-red-600 ml-2">- {e}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "export" && (
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">CSV Export</h3>
            <p className="text-xs text-gray-500 mb-3">
              Filter contacts below, then export as CSV. {exportFiltered.length} contacts match current filters.
            </p>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <input
                type="search"
                placeholder="Search..."
                className="input-field max-w-xs"
                value={exportSearch}
                onChange={(e) => setExportSearch(e.target.value)}
                aria-label="Search contacts to export"
              />
              <select className="select-field w-auto" value={exportStatus} onChange={(e) => setExportStatus(e.target.value)} aria-label="Filter export by status">
                <option value="all">All Statuses</option>
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="at_risk">At Risk</option>
                <option value="closed">Closed</option>
              </select>
              <select className="select-field w-auto" value={exportRisk} onChange={(e) => setExportRisk(e.target.value)} aria-label="Filter export by risk">
                <option value="all">All Risk</option>
                <option value="high">High Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="low">Low Risk</option>
              </select>
            </div>
            <button onClick={handleExport} className="btn-primary text-sm">
              Export {exportFiltered.length} Contact{exportFiltered.length !== 1 ? "s" : ""} as CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
