export const TEMPLATES = {
  // 1. THE ITEM CARD (Visible to Public)
  itemCard: (item) => {
    // Logic: Check if Lost or Found, and if Pending
    const isLost = item.type === "Lost";
    const isPending = item.status === "Pending";

    // Button Styles
    let btnClass = isLost ? "btn-outline-danger" : "btn-outline-success";
    let btnText = isLost ? "I Found This!" : "Claim Item";
    let isDisabled = "";
    const badge = isLost ? "bg-danger" : "bg-success";

    // If item is already claimed/found -> Lock it
    if (isPending) {
      btnClass = "btn-warning text-dark border-0";
      btnText = "Verification Pending...";
      isDisabled = "disabled";
    }

    // Image Fallback
    const img = item.image || "./assets/Logo.jpg";

    return `
      <div class="col-md-4 col-sm-6 mb-4 fade-in">
        <div class="card hover-card h-100 shadow-sm border-0">
          <div style="height: 200px; position: relative; overflow: hidden;">
            <span class="position-absolute top-0 end-0 m-3 badge ${badge} shadow">${item.type}</span>
            <img src="${img}" class="w-100 h-100 object-fit-cover" 
                 alt="${item.title}" 
                 onerror="this.src='./assets/Logo.jpg'">
          </div>
          <div class="card-body p-4 d-flex flex-column">
            <small class="text-muted fw-bold">${item.reference_id || "REF-###"}</small>
            <h5 class="fw-bold mt-1 mb-1">${item.title}</h5>
            <div class="text-muted small mb-3"><i class="bi bi-geo-alt-fill me-1"></i> ${item.location}</div>
            
            <div class="mt-auto pt-3 border-top">
              <button class="btn ${btnClass} w-100 btn-sm rounded-pill fw-bold action-btn" 
                      data-id="${item.id}" 
                      data-type="${item.type}"
                      ${isDisabled}>
                ${btnText}
              </button>
            </div>
          </div>
        </div>
      </div>`;
  },

  // 2. EMPTY STATE (When no items exist)
  emptyState: (msg = "No items found.") => `
    <div class="col-12 text-center py-5 text-muted">
        <i class="bi bi-inbox display-1 opacity-25"></i>
        <h4 class="mt-3">Nothing Here</h4>
        <p>${msg}</p>
    </div>`,

  // 3. ADMIN TABLE ROW (Visible ONLY to Admin)
  adminTableRow: (item) => {
    // Check Status to decide which buttons to show
    const isPending = item.status === "Pending";

    // ACTION BUTTONS LOGIC
    let actionButtons = "";
    if (isPending) {
      // Show Eye (Info), Check (Approve), X (Reject)
      actionButtons = `
            <button class="btn btn-sm btn-info text-white info-btn me-1" title="View Claimant Info" data-id="${item.id}" data-info="${item.claimant || "No Info"}"><i class="bi bi-eye"></i></button>
            <button class="btn btn-sm btn-success resolve-btn me-1" title="Confirm Returned" data-id="${item.id}"><i class="bi bi-check-lg"></i></button>
            <button class="btn btn-sm btn-warning text-white reject-btn me-1" title="Reject Claim" data-id="${item.id}"><i class="bi bi-x-lg"></i></button>
        `;
    } else {
      // Just Show Delete
      actionButtons = `<button class="btn btn-sm btn-outline-danger delete-btn" data-id="${item.id}">Delete</button>`;
    }

    return `
    <tr class="align-middle">
      <td><span class="badge ${item.type === "Lost" ? "bg-danger" : "bg-success"}">${item.type}</span></td>
      
      <td>
        <strong>${item.title}</strong><br>
        <small class="text-muted">${item.reference_id}</small>
        
        <br><small class="text-danger fw-bold"><i class="bi bi-key-fill me-1"></i>Secret: ${item.secret_key || "N/A"}</small>
      </td>
      
      <td>
        ${isPending ? '<span class="badge bg-warning text-dark">Action Needed</span>' : '<span class="badge bg-light text-dark border">Active</span>'}
      </td>
      
      <td>${item.location}</td>
      
      <td class="text-end" style="min-width: 140px;">
        ${actionButtons}
      </td>
    </tr>`;
  },
};
