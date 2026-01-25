function getHospital() {
  return localStorage.getItem("currentHospital");
}

/* =====================
   ADD MEDICINE
===================== */
function addMedicine() {
  const med = {
    hospital: getHospital(),
    name: medName.value,
    quantity: Number(medQty.value),
    mfg: medMfg.value,
    expiry: medExpiry.value,
    uses: medUses.value
  };

  if (!med.hospital || !med.name || !med.quantity || !med.mfg || !med.expiry || !med.uses) {
    alert("Please fill all fields");
    return;
  }

  let medicines = JSON.parse(localStorage.getItem("medicines")) || [];
  medicines.push(med);
  localStorage.setItem("medicines", JSON.stringify(medicines));

  clearInputs();
  showMedicines();
}

/* =====================
   SHOW MEDICINES
===================== */
function showMedicines() {
  const hospital = getHospital();
  document.getElementById("hospitalName").innerText = hospital;

  const table = document.getElementById("medicineTable");
  table.innerHTML = "";

  let medicines = JSON.parse(localStorage.getItem("medicines")) || [];

  medicines
    .filter(m => m.hospital === hospital)
    .forEach(m => {
      const status =
        m.quantity === 0 ? "OUT OF STOCK" :
        m.quantity < 50 ? "LOW" : "OK";

      const statusClass = m.quantity < 50 ? "low" : "ok";
      const safeData = encodeURIComponent(JSON.stringify(m));

      table.innerHTML += `
        <tr>
          <td>${m.name}</td>
          <td>${m.quantity}</td>
          <td class="${statusClass}">${status}</td>
          <td>
            <button class="qr-btn" onclick="showQR('${safeData}')">
              View QR
            </button>
          </td>
          <td>
            <button class="issue-btn" onclick="issueMedicine('${safeData}')">
              Issue
            </button>
          </td>
        </tr>
      `;
    });
}

/* =====================
   ISSUE MEDICINE
===================== */
function issueMedicine(encodedData) {
  let issuedQty = prompt("Enter quantity issued to patient:");

  if (!issuedQty || isNaN(issuedQty) || issuedQty <= 0) {
    alert("Invalid quantity");
    return;
  }

  issuedQty = Number(issuedQty);
  const med = JSON.parse(decodeURIComponent(encodedData));

  let medicines = JSON.parse(localStorage.getItem("medicines")) || [];

  const index = medicines.findIndex(m =>
    m.name === med.name &&
    m.hospital === med.hospital &&
    m.expiry === med.expiry
  );

  if (index === -1) {
    alert("Medicine not found");
    return;
  }

  if (medicines[index].quantity < issuedQty) {
    alert("Not enough stock");
    return;
  }

  medicines[index].quantity -= issuedQty;
  localStorage.setItem("medicines", JSON.stringify(medicines));

  showMedicines();
}

/* =====================
   QR CODE (PATIENT SAFE)
===================== */
function showQR(encodedData) {
  const m = JSON.parse(decodeURIComponent(encodedData));

  const qrText =
    "Medicine Name: " + m.name + "\n" +
    "Manufacturing Date: " + m.mfg + "\n" +
    "Expiry Date: " + m.expiry + "\n" +
    "Uses: " + m.uses;

  const qrDiv = document.getElementById("qrcode");
  qrDiv.innerHTML = "";

  new QRCode(qrDiv, {
    text: qrText,
    width: 200,
    height: 200
  });

  document.getElementById("qrSection").style.display = "block";
}

/* =====================
   DOWNLOAD QR
===================== */
function downloadQR() {
  const img = document.querySelector("#qrcode img");
  if (!img) {
    alert("Generate QR first");
    return;
  }

  const link = document.createElement("a");
  link.href = img.src;
  link.download = "medicine-qr.png";
  link.click();
}

/* =====================
   HELPERS
===================== */
function clearInputs() {
  medName.value = "";
  medQty.value = "";
  medMfg.value = "";
  medExpiry.value = "";
  medUses.value = "";
}

/* =====================
   ON LOAD
===================== */
window.onload = showMedicines;