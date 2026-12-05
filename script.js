const entries = [
  { id: "JF-1024", trader: "Ramesh Patel", initials: "RP", lot: "LOT-241", workIn: 240, workOut: 180, status: "In progress", date: "7 Dec, 10:30" },
  { id: "JF-1023", trader: "Jignesh Shah", initials: "JS", lot: "LOT-240", workIn: 320, workOut: 320, status: "Completed", date: "7 Dec, 09:45" },
  { id: "JF-1022", trader: "Kiran Traders", initials: "KT", lot: "LOT-239", workIn: 180, workOut: 120, status: "In progress", date: "6 Dec, 16:20" },
  { id: "JF-1021", trader: "Amit Textiles", initials: "AT", lot: "LOT-238", workIn: 450, workOut: 450, status: "Completed", date: "6 Dec, 14:10" },
  { id: "JF-1020", trader: "Paresh & Sons", initials: "PS", lot: "LOT-237", workIn: 200, workOut: 86, status: "Pending", date: "6 Dec, 11:55" },
  { id: "JF-1019", trader: "Vijay Enterprises", initials: "VE", lot: "LOT-236", workIn: 175, workOut: 100, status: "In progress", date: "5 Dec, 17:30" },
  { id: "JF-1018", trader: "Neelam Industries", initials: "NI", lot: "LOT-235", workIn: 275, workOut: 275, status: "Completed", date: "5 Dec, 15:05" },
  { id: "JF-1017", trader: "Hardik Fabrics", initials: "HF", lot: "LOT-234", workIn: 150, workOut: 125, status: "Completed", date: "5 Dec, 12:40" },
  { id: "JF-1016", trader: "Sagar Works", initials: "SW", lot: "LOT-233", workIn: 210, workOut: 210, status: "Completed", date: "4 Dec, 16:15" },
  { id: "JF-1015", trader: "Dipak Trading", initials: "DT", lot: "LOT-232", workIn: 300, workOut: 180, status: "In progress", date: "4 Dec, 13:25" },
  { id: "JF-1014", trader: "Mehul Corp", initials: "MC", lot: "LOT-231", workIn: 160, workOut: 160, status: "Pending", date: "4 Dec, 10:10" },
  { id: "JF-1013", trader: "Rajesh Garments", initials: "RG", lot: "LOT-230", workIn: 90, workOut: 60, status: "In progress", date: "3 Dec, 15:50" }
];

let activeFilter = "All";

const table = document.querySelector("#workTable");
const searchInput = document.querySelector("#searchInput");
const modal = document.querySelector("#modal");

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    const matchesFilter = activeFilter === "All" || entry.status === activeFilter;
    const matchesSearch = `${entry.trader} ${entry.lot}`.toLowerCase().includes(query);
    return matchesFilter && (query === "" || matchesSearch);
  });

  table.innerHTML = filtered.slice(0, 8).map((entry) => `
    <tr>
      <td><input type="checkbox" aria-label="Select ${entry.id}"></td>
      <td><strong class="entry-id">${entry.id}</strong></td>
      <td>
        <div class="trader">
          <div class="trader-avatar">${entry.initials}</div>
          <strong>${entry.trader}</strong>
        </div>
      </td>
      <td><span class="lot">${entry.lot}</span></td>
      <td>${entry.workIn.toLocaleString()}</td>
      <td>${entry.workOut.toLocaleString()}</td>
      <td><strong>${(entry.workIn - entry.workOut).toLocaleString()}</strong></td>
      <td><span class="status ${statusClass(entry.status)}"><i></i>${entry.status}</span></td>
      <td>${entry.date}</td>
      <td><button class="row-menu" aria-label="Options for ${entry.id}">•••</button></td>
    </tr>
  `).join("");

  document.querySelector("#showingText").textContent =
    `Showing ${filtered.length ? "1" : "0"}–${Math.min(filtered.length, 8)} of ${filtered.length} entries`;
}

searchInput.addEventListener("input", renderTable);

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    activeFilter = tab.dataset.filter;
    renderTable();
  });
});

document.querySelector("#openModal").addEventListener("click", () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  modal.querySelector("input").focus();
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelector("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.querySelector("#entryForm").addEventListener("submit", (event) => {
  event.preventEvent?.();
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const trader = form.get("trader").trim();
  const lot = form.get("lot").trim();
  const workIn = Number(form.get("workIn"));
  const workOut = Number(form.get("workOut"));
  const status = form.get("status");
  const initials = trader.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();

  entries.unshift({
    id: `JF-${1025 + (entries.length - 12)}`,
    trader,
    initials,
    lot,
    workIn,
    workOut,
    status,
    date: "7 Dec, now"
  });

  event.currentTarget.reset();
  closeModal();
  activeFilter = "All";
  document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item.dataset.filter === "All"));
  document.querySelector("#totalEntries").textContent = entries.length;
  renderTable();
});

document.querySelector("#selectAll").addEventListener("change", (event) => {
  document.querySelectorAll("#workTable input[type='checkbox']").forEach((checkbox) => {
    checkbox.checked = event.target.checked;
  });
});

document.querySelector(".menu-button").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

renderTable();
