function loadMedicines() {
  const hospital = document.getElementById("hospitalSelect").value;
  const table = document.getElementById("adminTable");
  const alertBox = document.getElementById("lowStockAlert");
  const lowCountSpan = document.getElementById("lowCount");

  table.innerHTML = "";
  alertBox.style.display = "none";
  let alertCount = 0;

  const medicines = JSON.parse(localStorage.getItem("medicines")) || [];

  const today = new Date();
  const warningDays = 30;

  medicines
    .filter(m => m.hospital === hospital)
    .forEach(m => {

      /* ---------- STOCK STATUS ---------- */
      let stockText = "OK";
      let stockClass = "ok";

      if (m.quantity === 0) {
        stockText = "OUT OF STOCK";
        stockClass = "out";
        alertCount++;
      } else if (m.quantity < 50) {
        stockText = "LOW STOCK";
        stockClass = "low";
        alertCount++;
      }

      /* ---------- EXPIRY STATUS ---------- */
      let expiryText = "OK";
      let expiryClass = "ok";

      const expiryDate = new Date(m.expiry);
      const diffDays = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        expiryText = "EXPIRED";
        expiryClass = "out";
        alertCount++;
      } else if (diffDays <= warningDays) {
        expiryText = "EXPIRING SOON";
        expiryClass = "low";
        alertCount++;
      }

      table.innerHTML += `
        <tr>
          <td>${m.name}</td>
          <td>${m.quantity}</td>
          <td class="${stockClass}">${stockText}</td>
          <td class="${expiryClass}">${expiryText}</td>
        </tr>
      `;
    });

  if (alertCount > 0) {
    lowCountSpan.innerText = alertCount;
    alertBox.style.display = "block";
  }
}

window.onload = loadMedicines;