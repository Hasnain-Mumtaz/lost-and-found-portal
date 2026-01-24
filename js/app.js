// js/app.js

// UPDATED IMPORTS (Everything is in the same 'js' folder now)
import { itemsApi, adminApi } from "./api.js";
import { TEMPLATES } from "./templates.js";
import { showToast } from "./utils.js"; // <--- NEW IMPORT

let allItems = [];
const path = window.location.pathname;

document.addEventListener("DOMContentLoaded", async () => {
  setupNavigation();

  if (path.includes("admin-login")) initLogin();
  else if (path.includes("admin.html")) await initDashboard();
  else if (path.includes("report.html")) initReport();
  else if (path.includes("lost.html") || path.includes("found.html"))
    await initList();

  // --- TRACKING LOGIC (Updated with Toasts) ---
  const trackBtn = document.getElementById("trackBtn");
  if (trackBtn) {
    trackBtn.addEventListener("click", async () => {
      const refId = document.getElementById("trackInput").value.trim();

      // ERROR TOAST
      if (!refId) return showToast("Please enter a Reference ID.", "error");

      try {
        const items = await itemsApi.getAll();
        const item = items.find((i) => i.reference_id === refId);

        if (!item) {
          // ERROR TOAST
          showToast(
            "Reference ID not found. Please check your spelling.",
            "error",
          );
        } else if (item.status === "Pending") {
          // SUCCESS TOAST
          showToast(
            `GOOD NEWS!\n\nStatus: PENDING (Item Reported)\n\nPlease visit the Admin Office immediately. You will need your SECRET KEY (if applicable) to claim it.`,
            "success",
          );
        } else if (item.status === "Active") {
          // INFO TOAST
          showToast(
            `Status: Active\n\nYour item is listed, but no one has reported any action on it yet.`,
            "info",
          );
        } else {
          // INFO TOAST
          showToast(`Status: ${item.status}`, "info");
        }
      } catch (error) {
        showToast("Connection Error.", "error");
      }
    });
  }

  if (sessionStorage.getItem("isAdmin")) {
    const signOut =
      document.getElementById("signOutBtn") ||
      document.getElementById("adminSignOutBtn");
    if (signOut) {
      signOut.classList.remove("d-none");
      document.getElementById("adminLink")?.classList.add("d-none");
      signOut.addEventListener("click", () => {
        sessionStorage.removeItem("isAdmin");
        window.location.href = "./index.html";
      });
    }
  }
});

// --- LIST PAGE LOGIC (Updated with Toasts) ---
async function initList() {
  const isLostPage = path.includes("lost.html");
  const filter = isLostPage ? "Lost" : "Found";

  try {
    const data = await itemsApi.getAll();
    allItems = data.filter((i) => i.type === filter && i.status !== "Resolved");
    render(allItems);

    document.getElementById("filterBtn")?.addEventListener("click", doSearch);

    document
      .getElementById("itemsGrid")
      .addEventListener("click", async (e) => {
        if (e.target.classList.contains("action-btn")) {
          const id = e.target.dataset.id;
          const type = e.target.dataset.type;

          const msg =
            type === "Lost"
              ? "You found this? Enter your Name & Phone to notify the owner:"
              : "Is this yours? Enter your Student ID to claim it:";

          const info = prompt(msg);

          if (info) {
            await itemsApi.update(id, { status: "Pending", claimant: info });

            // --- SMART TOAST LOGIC ---
            if (type === "Lost") {
              // User found a Lost item
              showToast(
                "Thank you! \nPlease drop the item off at the Admin Office so the Owner can retrieve it.",
                "success",
              );
            } else {
              // User is claiming a Found item
              showToast(
                "Claim Pending!\n\nPlease visit the Admin Office with your `Student ID/Secret Key` to verify ownership and collect your item.",
                "success",
              );
            }

            // DELAY RELOAD (So user can read the toast)
            setTimeout(() => location.reload(), 4000);
          }
        }
      });
  } catch (e) {
    console.error(e);
    document.getElementById("itemsGrid").innerHTML =
      TEMPLATES.emptyState("Server Offline");
  }
}

// --- REPORT LOGIC (Secret Key Hidden Logic Here) ---
function initReport() {
  const reportForm = document.getElementById("reportForm");
  const typeSelect = document.getElementById("itemType");
  const secretSection = document.getElementById("secretSection");
  const secretInput = document.getElementById("itemSecret");

  if (!reportForm) return;

  // 1. Auto-select type from URL
  const urlType = new URLSearchParams(window.location.search).get("type");
  if (urlType) {
    typeSelect.value = urlType.charAt(0).toUpperCase() + urlType.slice(1);
  }

  // 2. Function to Toggle Secret Key Visibility
  function toggleSecret() {
    if (typeSelect.value === "Found") {
      secretSection.style.display = "none"; // Hide it
      secretInput.removeAttribute("required"); // Don't require it
      secretInput.value = ""; // Clear it
    } else {
      secretSection.style.display = "block"; // Show it
      secretInput.setAttribute("required", "true"); // Require it
    }
  }

  // Run on load and whenever selection changes
  toggleSecret();
  typeSelect.addEventListener("change", toggleSecret);

  // Date restriction
  const dateInput = document.getElementById("itemDate");
  if (dateInput) dateInput.max = new Date().toISOString().split("T")[0];

  reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const type = typeSelect.value;
      const defaultImage =
        type === "Lost"
          ? "./assets/lost-portal.jpg"
          : "./assets/found-portal.jpg";
      const secretKey = secretInput.value || "N/A"; // Use 'N/A' if hidden

      const newItem = {
        reference_id: `LF-${Math.floor(Math.random() * 10000)}`,
        type: type,
        status: "Active",
        secret_key: secretKey,
        title: document.getElementById("itemName").value,
        category: document.getElementById("itemCategory").value,
        location: document.getElementById("itemLocation").value,
        date: document.getElementById("itemDate").value,
        description: document.getElementById("itemDescription").value,
        image: defaultImage,
      };

      await itemsApi.create(newItem);
      showSuccessModal(newItem.reference_id, type, secretKey);
    } catch (error) {
      console.error("Submission Failed:", error);
      showToast("Error submitting form.", "error"); // RED TOAST
    }
  });
}

// --- SUCCESS MODAL (Kept exactly as is) ---
function showSuccessModal(refId, type, secretKey) {
  const overlay = document.createElement("div");
  overlay.className = "custom-modal-overlay";
  const btnText = type === "Lost" ? "View My Lost Item" : "View My Found Item";

  // Only show Secret Key part if it's a LOST item
  const secretHTML =
    type === "Lost"
      ? `
        <div class="p-3 bg-danger bg-opacity-10 border border-danger rounded">
            <small class="text-danger fw-bold text-uppercase"><i class="bi bi-key-fill me-1"></i>Secret Key (PRIVATE):</small>
            <div class="fw-bold text-danger fs-2">${secretKey}</div>
        </div>
        <p class="small text-muted mb-4 mt-2">
            <strong>SAVE THIS!</strong> Admin will ask for this word.
        </p>
    `
      : `<p class="small text-muted mb-4">Thank you for reporting a found item!</p>`;

  overlay.innerHTML = `
        <div class="custom-modal">
            <div class="modal-icon"><i class="bi bi-check-lg"></i></div>
            <h3 class="fw-bold">Report Saved!</h3>
            
            <div class="alert alert-light text-start shadow-sm border mb-2">
                <div class="mb-2 text-center">
                    <small class="text-muted fw-bold text-uppercase">Reference ID:</small>
                    <div class="fw-bold text-dark fs-4">${refId}</div>
                </div>
                ${secretHTML}
            </div>
            
            <button id="modalBtn" class="btn btn-primary btn-pill w-100 shadow">
                ${btnText}
            </button>
        </div>`;

  document.body.appendChild(overlay);

  document.getElementById("modalBtn").addEventListener("click", () => {
    window.location.href = type === "Lost" ? "./lost.html" : "./found.html";
  });
}

// --- HELPERS ---
function doSearch() {
  const name = document.getElementById("searchName")?.value.toLowerCase();
  const loc = document.getElementById("searchLocation")?.value.toLowerCase();
  const cat = document.getElementById("searchCategory")?.value;
  const filtered = allItems.filter((item) => {
    return (
      (!name || item.title.toLowerCase().includes(name)) &&
      (!loc || item.location.toLowerCase().includes(loc)) &&
      (!cat || item.category === cat)
    );
  });
  render(filtered);
}

async function initDashboard() {
  if (!sessionStorage.getItem("isAdmin"))
    return (window.location.href = "./admin-login.html");

  const data = await itemsApi.getAll();
  const tbody = document.getElementById("adminTableBody");
  if (tbody) tbody.innerHTML = data.map(TEMPLATES.adminTableRow).join("");

  tbody?.addEventListener("click", async (e) => {
    const target = e.target.closest("button");
    if (!target) return;
    const id = target.dataset.id;

    // 1. Info Button (Keep standard alert for reading text)
    if (target.classList.contains("info-btn"))
      alert(`Claimant Info:\n${target.dataset.info}`);

    // 2. Reject Button
    if (target.classList.contains("reject-btn")) {
      if (confirm("Reject this claim?")) {
        await itemsApi.update(id, { status: "Active", claimant: "" });
        showToast("Claim Rejected. Item is Active again.", "success"); // <--- GREEN TOAST
        setTimeout(() => location.reload(), 4000); // <--- DELAY
      }
    }

    // 3. Resolve (returned) Button
    if (target.classList.contains("resolve-btn")) {
      if (confirm("Confirm item returned to owner?")) {
        await itemsApi.delete(id);
        showToast("Success! Item marked as Returned.", "success"); // <--- GREEN TOAST
        setTimeout(() => location.reload(), 4000); // <--- DELAY
      }
    }

    // 4. Delete Button
    if (target.classList.contains("delete-btn")) {
      if (confirm("Permanently delete this item?")) {
        await itemsApi.delete(id);
        showToast("Item Deleted.", "error"); // <--- RED TOAST
        setTimeout(() => location.reload(), 4000); // <--- DELAY
      }
    }
  });
}

function initLogin() {
  document.getElementById("adminLoginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (adminApi.verify(document.getElementById("adminPassword").value)) {
      sessionStorage.setItem("isAdmin", "true");
      window.location.href = "./admin.html";
    } else showToast("Wrong Password", "error"); // RED TOAST
  });
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach((l) => {
    if (l.href === location.href) l.classList.add("active");
  });
}
function render(items) {
  document.getElementById("itemsGrid").innerHTML = items.length
    ? items.map(TEMPLATES.itemCard).join("")
    : TEMPLATES.emptyState();
}
