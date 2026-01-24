// js/utils.js

export function showToast(message, type = "info") {
  // 1. Create container if missing
  let container = document.getElementById("global-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "global-toast-container";
    container.className = "toast-container position-fixed bottom-0 end-0 p-3";
    container.style.zIndex = "9999";
    document.body.appendChild(container);
  }

  // 2. Determine Color
  let bgClass = "text-bg-primary";
  if (type === "success") bgClass = "text-bg-success";
  if (type === "error") bgClass = "text-bg-danger";
  if (type === "warning") bgClass = "text-bg-warning text-dark";

  // 3. HTML Template
  const toastId = `toast-${Date.now()}`;
  const html = `
    <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow-lg fade show" role="alert">
        <div class="d-flex">
            <div class="toast-body fw-bold">
                ${type === "success" ? '<i class="bi bi-check-circle-fill me-2"></i>' : ""}
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    </div>`;

  container.insertAdjacentHTML("beforeend", html);

  // 4. Initialize Bootstrap Toast (With Safety Check)
  const toastEl = document.getElementById(toastId);

  if (window.bootstrap) {
    const bsToast = new window.bootstrap.Toast(toastEl, { delay: 4000 });
    bsToast.show();
  } else {
    console.error("Bootstrap JS not loaded! Toast cannot show.");
    // Fallback for debugging
    alert(message);
  }

  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}
