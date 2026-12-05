import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const fallbackEntries = [
  { _id: "1", id: "JF-1024", trader: "Ramesh Patel", lot: "LOT-241", workIn: 240, workOut: 180, status: "In progress", date: "7 Dec, 10:30" },
  { _id: "2", id: "JF-1023", trader: "Jignesh Shah", lot: "LOT-240", workIn: 320, workOut: 320, status: "Completed", date: "7 Dec, 09:45" },
  { _id: "3", id: "JF-1022", trader: "Kiran Traders", lot: "LOT-239", workIn: 180, workOut: 120, status: "In progress", date: "6 Dec, 16:20" },
  { _id: "4", id: "JF-1021", trader: "Amit Textiles", lot: "LOT-238", workIn: 450, workOut: 450, status: "Completed", date: "6 Dec, 14:10" },
  { _id: "5", id: "JF-1020", trader: "Paresh & Sons", lot: "LOT-237", workIn: 200, workOut: 86, status: "Pending", date: "6 Dec, 11:55" },
  { _id: "6", id: "JF-1019", trader: "Vijay Enterprises", lot: "LOT-236", workIn: 175, workOut: 100, status: "In progress", date: "5 Dec, 17:30" },
  { _id: "7", id: "JF-1018", trader: "Neelam Industries", lot: "LOT-235", workIn: 275, workOut: 275, status: "Completed", date: "5 Dec, 15:05" },
  { _id: "8", id: "JF-1017", trader: "Hardik Fabrics", lot: "LOT-234", workIn: 150, workOut: 125, status: "Completed", date: "5 Dec, 12:40" },
  { _id: "9", id: "JF-1016", trader: "Sagar Works", lot: "LOT-233", workIn: 210, workOut: 210, status: "Completed", date: "4 Dec, 16:15" },
  { _id: "10", id: "JF-1015", trader: "Dipak Trading", lot: "LOT-232", workIn: 300, workOut: 180, status: "In progress", date: "4 Dec, 13:25" },
  { _id: "11", id: "JF-1014", trader: "Mehul Corp", lot: "LOT-231", workIn: 160, workOut: 160, status: "Pending", date: "4 Dec, 10:10" },
  { _id: "12", id: "JF-1013", trader: "Rajesh Garments", lot: "LOT-230", workIn: 90, workOut: 60, status: "In progress", date: "3 Dec, 15:50" }
];

function initials(name) {
  return name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

function entryDateKey(entry) {
  if (entry.dateKey) return entry.dateKey;
  const match = entry.date?.match(/\b(\d{1,2})\s+Dec\b/);
  return match ? `2026-12-${match[1].padStart(2, "0")}` : "";
}

export default function App() {
  const [entries, setEntries] = useState(fallbackEntries);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("Work register");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/entries`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Unable to load entries")))
      .then((data) => {
        if (Array.isArray(data)) setEntries(data);
      })
      .catch((error) => {
        console.error("Unable to load entries:", error);
        setToast({ type: "error", message: "Backend unavailable. Showing demo data." });
      });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filtered = useMemo(() => entries.filter((entry) => {
    const matchesFilter = filter === "All" || entry.status === filter;
    const matchesStatus = statusFilter === "All" || entry.status === statusFilter;
    const matchesDate = !dateFilter || entryDateKey(entry) === dateFilter;
    const search = `${entry.trader} ${entry.lot}`.toLowerCase();
    return matchesFilter && matchesStatus && matchesDate && search.includes(query.toLowerCase());
  }), [entries, filter, statusFilter, dateFilter, query]);

  const summaryEntries = filtered;
  const workIn = summaryEntries.reduce((sum, entry) => sum + Number(entry.workIn || 0), 0);
  const workOut = summaryEntries.reduce((sum, entry) => sum + Number(entry.workOut || 0), 0);
  const inProgress = summaryEntries.filter((entry) => entry.status === "In progress").length;
  const uniqueTraders = [...new Set(entries.map((entry) => entry.trader))];
  const uniqueLots = [...new Set(entries.map((entry) => entry.lot))];

  function navigateTo(page) {
    setActivePage(page);
    setSidebarOpen(false);
  }

  async function addEntry(event) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      trader: form.get("trader").trim(),
      lot: form.get("lot").trim(),
      workIn: Number(form.get("workIn")),
      workOut: Number(form.get("workOut")),
      status: form.get("status"),
      dateKey: form.get("date")
    };

    const duplicate = entries.some((entry) =>
      entry.trader.trim().toLowerCase() === payload.trader.toLowerCase() &&
      entry.lot.trim().toLowerCase() === payload.lot.toLowerCase()
    );
    if (duplicate) {
      setToast({ type: "error", message: "Duplicate entry: this trader and lot already exist." });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || "Unable to save entry");
      }
      const created = await response.json();
      setEntries((current) => [created, ...current]);
      event.currentTarget.reset();
      setModalOpen(false);
      setToast({ type: "success", message: "Entry added successfully." });
    } catch (error) {
      setToast({ type: "error", message: error.message || "Unable to save entry." });
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(entry) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/entries/${entry._id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete entry.");
    } catch (error) {
      setToast({ type: "error", message: error.message || "Unable to delete entry." });
      return;
    }
    setEntries((current) => current.filter((item) => item._id !== entry._id));
  }

  return (
    <>
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <a className="brand" href="#" aria-label="JobFlow home">
          <span className="brand-mark">JF</span><span>JobFlow</span>
        </a>
        <nav className="nav" aria-label="Main navigation">
          <button type="button" className={`nav-item ${activePage === "Overview" ? "active" : ""}`} onClick={() => navigateTo("Overview")}><svg viewBox="0 0 24 24"><path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z"/></svg><span>Overview</span></button>
          <button type="button" className={`nav-item ${activePage === "Work register" ? "active" : ""}`} onClick={() => navigateTo("Work register")}><svg viewBox="0 0 24 24"><path d="M6 2h12a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-4 2V4a2 2 0 0 1 2-2Zm2 5v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h5v-2H8Z"/></svg><span>Work register</span></button>
          <button type="button" className={`nav-item ${activePage === "Traders" ? "active" : ""}`} onClick={() => navigateTo("Traders")}><svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3ZM8 11c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13Zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5Z"/></svg><span>Traders</span></button>
          <button type="button" className={`nav-item ${activePage === "Lot details" ? "active" : ""}`} onClick={() => navigateTo("Lot details")}><svg viewBox="0 0 24 24"><path d="M11 2h2v2h4a2 2 0 0 1 2 2v2h2v2h-2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8H3v-2h2V6a2 2 0 0 1 2-2h4V2Zm-4 8v8h10v-8H7Zm2-4v2h6V6H9Z"/></svg><span>Lot details</span></button>
          <button type="button" className={`nav-item ${activePage === "Reports" ? "active" : ""}`} onClick={() => navigateTo("Reports")}><svg viewBox="0 0 24 24"><path d="M3 3h18v18H3V3Zm4 13 3-3 2 2 5-6 1.5 1.5L12 17l-2-2-4 4-1-1v-2Z"/></svg><span>Reports</span></button>
        </nav>
        <div className="sidebar-footer">
          <a className="nav-item" href="#"><svg viewBox="0 0 24 24"><path d="M19.43 12.98c.04-.32.07-.65.07-.98s-.03-.66-.08-.98l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.28 7.28 0 0 0-1.69-.98L14.5 2.42A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.24-1.18.56-1.69.98l-2.49-1a.49.49 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.65c-.04.32-.08.66-.08.98s.03.66.08.98l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.12.22.37.31.61.22l2.49-1c.51.4 1.08.73 1.69.98l.38 2.65A.49.49 0 0 0 10 22h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.18-.58 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.65ZM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5Z"/></svg><span>Settings</span></a>
          <div className="user"><div className="avatar">MM</div><div><strong>Mahesh Makvana</strong><span>Administrator</span></div><button className="icon-button">•••</button></div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen((open) => !open)} aria-label="Open navigation"><span/><span/><span/></button>
          <div><p className="eyebrow">Wednesday, 7 December 2026</p><h1>{activePage}</h1></div>
          <div className="top-actions">
            <label className="search"><svg viewBox="0 0 24 24"><path d="m21 19-4.35-4.35A7.5 7.5 0 1 0 15.35 16L20 20.65 21 19ZM5 10.5a5.5 5.5 0 1 1 11 0 5.5 5.5 0 0 1-11 0Z"/></svg><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search trader or lot"/></label>
            <button className="add-button" onClick={() => setModalOpen(true)}><span>+</span><span>Add work entry</span></button>
          </div>
        </header>

        <section className="stats" aria-label="Work summary">
          <article className="stat-card"><div className="stat-icon purple"><svg viewBox="0 0 24 24"><path d="M6 2h12v20H6V2Zm3 4h6V4H9v2Zm0 4h6V8H9v2Zm0 4h6v-2H9v2Zm0 4h6v-2H9v2Z"/></svg></div><div><span>Total entries</span><strong>{summaryEntries.length}</strong></div><small className="trend up">+8.2%</small></article>
          <article className="stat-card"><div className="stat-icon green"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5v4h4v2h-6V7h2Z"/></svg></div><div><span>Work in</span><strong>{workIn.toLocaleString()}</strong></div><small>Pieces</small></article>
          <article className="stat-card"><div className="stat-icon orange"><svg viewBox="0 0 24 24"><path d="M12 2 4 6v6c0 5.05 3.41 9.76 8 11 4.59-1.24 8-5.95 8-11V6l-8-4Zm-1 14-4-4 1.41-1.41L11 13.17l4.59-4.58L17 10l-6 6Z"/></svg></div><div><span>Work out</span><strong>{workOut.toLocaleString()}</strong></div><small>Pieces</small></article>
          <article className="stat-card"><div className="stat-icon blue"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4V4Zm3 3v10h10V7H7Zm2 2h6v2H9V9Zm0 4h6v2H9v-2Z"/></svg></div><div><span>In progress</span><strong>{inProgress}</strong></div><small>Lots</small></article>
        </section>

        {activePage === "Traders" && (
          <section className="table-card">
            <div className="table-toolbar"><h2 className="section-title">All traders</h2><button className="filter-button" onClick={() => setModalOpen(true)}>+ Add entry</button></div>
            <div className="table-wrap">
              <table><thead><tr><th>Trader</th><th>Lots</th><th>Work in</th><th>Work out</th><th>Balance</th><th>Status</th></tr></thead>
                <tbody>{uniqueTraders.map((trader) => {
                  const rows = entries.filter((entry) => entry.trader === trader);
                  const incoming = rows.reduce((sum, row) => sum + Number(row.workIn), 0);
                  const outgoing = rows.reduce((sum, row) => sum + Number(row.workOut), 0);
                  const open = rows.some((row) => row.status === "In progress");
                  return <tr key={trader}><td><div className="trader"><div className="trader-avatar">{initials(trader)}</div><strong>{trader}</strong></div></td><td>{rows.length} lots</td><td>{incoming.toLocaleString()}</td><td>{outgoing.toLocaleString()}</td><td><strong>{(incoming - outgoing).toLocaleString()}</strong></td><td><span className={`status ${open ? "in-progress" : "completed"}`}><i/> {open ? "In progress" : "Completed"}</span></td></tr>;
                })}</tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === "Lot details" && (
          <section className="table-card">
            <div className="table-toolbar"><h2 className="section-title">Lot register</h2><button className="filter-button" onClick={() => setModalOpen(true)}>+ Add lot</button></div>
            <div className="table-wrap">
              <table><thead><tr><th>Lot</th><th>Trader</th><th>Work in</th><th>Work out</th><th>Balance</th><th>Status</th></tr></thead>
                <tbody>{uniqueLots.map((lot) => {
                  const row = entries.find((entry) => entry.lot === lot);
                  return <tr key={lot}><td><span className="lot">{lot}</span></td><td>{row.trader}</td><td>{Number(row.workIn).toLocaleString()}</td><td>{Number(row.workOut).toLocaleString()}</td><td><strong>{(Number(row.workIn) - Number(row.workOut)).toLocaleString()}</strong></td><td><span className={`status ${row.status.toLowerCase().replace(/\s+/g, "-")}`}><i/> {row.status}</span></td></tr>;
                })}</tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === "Reports" && (
          <section className="table-card reports-card">
            <div className="table-toolbar"><h2 className="section-title">Work summary report</h2><button className="filter-button" onClick={() => window.print()}>Print report</button></div>
            <div className="report-grid">
              <article><span>Completed lots</span><strong>{entries.filter((entry) => entry.status === "Completed").length}</strong></article>
              <article><span>Open lots</span><strong>{entries.filter((entry) => entry.status !== "Completed").length}</strong></article>
              <article><span>Current balance</span><strong>{(workIn - workOut).toLocaleString()}</strong></article>
              <article><span>Completion rate</span><strong>{entries.length ? Math.round(entries.filter((entry) => entry.status === "Completed").length / entries.length * 100) : 0}%</strong></article>
            </div>
          </section>
        )}

        {(activePage === "Work register" || activePage === "Overview") && <section className="table-card">
          <div className="table-toolbar">
            <div className="tabs" role="tablist">
              {["All", "In progress", "Completed"].map((name) => <button key={name} className={`tab ${filter === name ? "active" : ""}`} onClick={() => setFilter(name)}>{name === "All" ? "All entries" : name}<span>{name === "All" ? entries.length : entries.filter((entry) => entry.status === name).length}</span></button>)}
            </div>
            <div className="filters">
              <label className="filter-control date-control" title="Filter by date">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v3h6V2h2v3h3v15H4V5h3V2Zm11 8H6v8h12v-8Z"/></svg>
                <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.currentTarget.value)} onInput={(event) => setDateFilter(event.currentTarget.value)} aria-label="Filter by date"/>
              </label>
              <select className="filter-control status-control" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                <option value="All">All statuses</option>
                <option value="In progress">In progress</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>
          <div className="table-wrap">
            <table><thead><tr><th><input type="checkbox" aria-label="Select all"/></th><th>Entry ID</th><th>Trader</th><th>Lot</th><th>Work in</th><th>Work out</th><th>Balance</th><th>Status</th><th>Date</th><th/></tr></thead>
              <tbody>{filtered.slice(0, 8).map((entry) => (
                <tr key={entry._id || entry.id}><td><input type="checkbox"/></td><td><strong className="entry-id">{entry.id}</strong></td><td><div className="trader"><div className="trader-avatar">{initials(entry.trader)}</div><strong>{entry.trader}</strong></div></td><td><span className="lot">{entry.lot}</span></td><td>{Number(entry.workIn).toLocaleString()}</td><td>{Number(entry.workOut).toLocaleString()}</td><td><strong>{(Number(entry.workIn) - Number(entry.workOut)).toLocaleString()}</strong></td><td><span className={`status ${entry.status.toLowerCase().replace(/\s+/g, "-")}`}><i/>{entry.status}</span></td><td>{entry.date}</td><td><button className="row-menu" onClick={() => deleteEntry(entry)} title="Delete entry">•••</button></td></tr>
              ))}</tbody>
            </table>
          </div>
          <footer className="table-footer"><span>Showing {filtered.length ? "1" : "0"}–{Math.min(filtered.length, 8)} of {filtered.length} entries</span><div className="pagination"><button>‹</button><button className="page active">1</button><button className="page">2</button><button>›</button></div></footer>
        </section>}
      </main>

      {modalOpen && <div className="modal-backdrop open" onMouseDown={(event) => !saving && event.target === event.currentTarget && setModalOpen(false)}><section className="modal" role="dialog" aria-modal="true"><header><div><p className="eyebrow">New transaction</p><h2>Add work entry</h2></div><button className="close-button" disabled={saving} onClick={() => setModalOpen(false)}>×</button></header><form onSubmit={addEntry}><label>Trader name<input name="trader" required placeholder="Enter trader name"/></label><label>Lot number<input name="lot" required placeholder="e.g. LOT-104"/></label><div className="form-grid"><label>Work in (pieces)<input name="workIn" type="number" min="0" required placeholder="0"/></label><label>Work out (pieces)<input name="workOut" type="number" min="0" required placeholder="0"/></label></div><label>Date<input name="date" type="date" required defaultValue="2026-12-07"/></label><label>Status<select name="status"><option>In progress</option><option>Completed</option><option>Pending</option></select></label><button className="submit-button" type="submit" disabled={saving}>{saving ? "Saving..." : "Save entry"}</button></form></section></div>}
      {toast && <div className={`toast ${toast.type}`} role="status" aria-live="polite"><span>{toast.type === "success" ? "✓" : "!"}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Dismiss">×</button></div>}
    </>
  );
}
