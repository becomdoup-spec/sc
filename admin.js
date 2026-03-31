const SUPABASE_URL = "https://uaaohtpfmgkdgnkzvgzb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_DrflzkNWV5E2DYduVmI2sw_SeT2CIt9";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

let applicationsData = [];

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("unlockBtn");
  const codeInput = document.getElementById("adminCode");

  if (btn) btn.addEventListener("click", unlock);
  if (codeInput) {
    codeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") unlock();
    });
  }

  document.getElementById("exportExcel").addEventListener("click", exportToExcel);
  document.getElementById("exportPDF").addEventListener("click", exportToPDF);
});

function unlock() {
  const code = document.getElementById("adminCode").value.trim();
  const error = document.getElementById("error");

  if (code !== "1805") {
    error.textContent = "Invalid code";
    return;
  }

  error.textContent = "";
  document.getElementById("dataSection").style.display = "block";
  loadData();
}

async function loadData() {
  const { data, error } = await supabaseClient
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    alert("Failed to load applications");
    return;
  }

  applicationsData = data || [];

  const rows = document.getElementById("rows");
  rows.innerHTML = "";

  if (applicationsData.length === 0) {
    rows.innerHTML = '<tr><td colspan="6" class="empty-state">No applications yet</td></tr>';
    return;
  }

  applicationsData.forEach(app => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td data-label="Name">${escapeHtml(app.name)}</td>
      <td data-label="Phone">${escapeHtml(app.phone)}</td>
      <td data-label="Email">${escapeHtml(app.email || "-")}</td>
      <td data-label="Role">${escapeHtml(app.role)}</td>
      <td data-label="About">${escapeHtml(app.about)}</td>
      <td data-label="Resume">
        ${
          app.resume_url
            ? `<a href="${escapeHtml(app.resume_url)}" target="_blank" rel="noopener">View</a>`
            : "-"
        }
      </td>
    `;

    rows.appendChild(tr);
  });
}

/* ===============================
   EXPORT TO EXCEL
================================ */
function exportToExcel() {
  if (applicationsData.length === 0) {
    alert("No data to export");
    return;
  }

  const exportRows = applicationsData.map((app, i) => ({
    "S.No": i + 1,
    "Name": app.name || "",
    "Phone": app.phone || "",
    "Email": app.email || "-",
    "Role": app.role || "",
    "About": app.about || "",
    "Resume Link": app.resume_url || "-"
  }));

  const ws = XLSX.utils.json_to_sheet(exportRows);

  /* Column widths */
  ws["!cols"] = [
    { wch: 5 },
    { wch: 20 },
    { wch: 15 },
    { wch: 25 },
    { wch: 15 },
    { wch: 40 },
    { wch: 40 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Applications");
  XLSX.writeFile(wb, "Society_Cafe_Applications.xlsx");
}

/* ===============================
   EXPORT TO PDF
================================ */
function exportToPDF() {
  if (applicationsData.length === 0) {
    alert("No data to export");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  doc.setFontSize(18);
  doc.setTextColor(31, 31, 31);
  doc.text("Society Cafe — Applications", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Generated: " + new Date().toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric"
  }), 14, 25);

  const tableData = applicationsData.map((app, i) => [
    i + 1,
    app.name || "",
    app.phone || "",
    app.email || "-",
    app.role || "",
    app.about || "",
    app.resume_url ? "Yes" : "No"
  ]);

  doc.autoTable({
    startY: 32,
    head: [["#", "Name", "Phone", "Email", "Role", "About", "Resume"]],
    body: tableData,
    styles: {
      fontSize: 9,
      cellPadding: 4,
      lineColor: [224, 218, 210],
      lineWidth: 0.3
    },
    headStyles: {
      fillColor: [245, 241, 236],
      textColor: [31, 31, 31],
      fontStyle: "bold",
      fontSize: 9
    },
    alternateRowStyles: {
      fillColor: [250, 247, 242]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      5: { cellWidth: 70 },
      6: { cellWidth: 16, halign: "center" }
    },
    margin: { left: 14, right: 14 }
  });

  doc.save("Society_Cafe_Applications.pdf");
}

/* ===============================
   UTILS
================================ */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
