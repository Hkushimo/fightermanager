const services = [
  ["Podcast Appearance with Social Clips", "Podcast / Media", "Per Appearance", 350, 175],
  ["Training Montage Video", "Video", "Per Video", 350, 250],
  ["Fight Trailer Video", "Video", "Per Video", 350, 250],
  ["Brand Identity Design", "Branding", "Per Package", 150, 0],
  ["Merchandise Order", "Merchandise", "Per Order", 350, 200],
  ["Flyer Design", "Graphics", "Per Flyer", 40, 0],
  ["Sponsor Pitch Graphic", "Graphics", "Per Graphic", 100, 40],
  ["Professional Photo Shoot", "Photography", "Per Shoot", 250, 125],
  ["Blog Publication", "Media", "Per Post", 100, 0]
];

const setupFees = [
  {
    name: "Consulting",
    unit: "Package",
    qty: 1,
    price: 100,
    cost: 0
  }
];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const serviceContainer = document.querySelector("#services");

function unitLabel(unit) {
  return unit.replace("Per ", "");
}

function renderServices() {
  serviceContainer.innerHTML = services.map((service, index) => {
    const [name, category, unit, price, cost] = service;
    return `
      <div class="service-row" data-row="${index}">
        <input class="include" type="checkbox" aria-label="Include ${name}">
        <div>
          <strong>${name}</strong>
          <small>${category} · ${unit}</small>
        </div>
        <label>Qty<input class="qty" type="number" min="0" step="1" value="1"></label>
        <label>Client $<input class="price" type="number" min="0" step="1" value="${price}"></label>
        <label>Internal $<input class="cost" type="number" min="0" step="1" value="${cost}"></label>
        <span class="line-total">$0</span>
      </div>
    `;
  }).join("");
}

function selectedLines() {
  const checkedServices = [...document.querySelectorAll(".service-row")]
    .filter((row) => row.querySelector(".include").checked)
    .map((row) => {
      const service = services[Number(row.dataset.row)];
      const qty = Number(row.querySelector(".qty").value) || 0;
      const price = Number(row.querySelector(".price").value) || 0;
      const cost = Number(row.querySelector(".cost").value) || 0;
      return {
        name: service[0],
        unit: unitLabel(service[2]),
        qty,
        price,
        cost,
        total: qty * price,
        internal: qty * cost
      };
    });

  const selectedSetupFees = document.querySelector("#includeConsulting").checked ? setupFees : [];

  return [
    ...selectedSetupFees.map((fee) => ({
      ...fee,
      total: fee.qty * fee.price,
      internal: fee.qty * fee.cost
    })),
    ...checkedServices
  ];
}

function value(id) {
  return document.querySelector(`#${id}`).value.trim();
}

function update() {
  const selectedSetupFees = document.querySelector("#includeConsulting").checked ? setupFees : [];
  let packageTotal = selectedSetupFees.reduce((sum, fee) => sum + fee.qty * fee.price, 0);
  let internalTotal = selectedSetupFees.reduce((sum, fee) => sum + fee.qty * fee.cost, 0);

  document.querySelectorAll(".service-row").forEach((row) => {
    const checked = row.querySelector(".include").checked;
    const qty = Number(row.querySelector(".qty").value) || 0;
    const price = Number(row.querySelector(".price").value) || 0;
    const cost = Number(row.querySelector(".cost").value) || 0;
    const total = checked ? qty * price : 0;
    row.querySelector(".line-total").textContent = money.format(total);
    packageTotal += total;
    internalTotal += checked ? qty * cost : 0;
  });

  const deposit = Number(value("deposit")) || 0;
  document.querySelector("#packageTotal").textContent = money.format(packageTotal);
  document.querySelector("#internalTotal").textContent = money.format(internalTotal);
  document.querySelector("#profitTotal").textContent = money.format(packageTotal - internalTotal);
  document.querySelector("#consultingTotal").textContent = money.format(selectedSetupFees.reduce((sum, fee) => sum + fee.qty * fee.price, 0));

  document.querySelectorAll("[data-print]").forEach((node) => {
    node.textContent = value(node.dataset.print) || "TBD";
  });
  document.querySelector("#printPeriod").textContent = `${value("startDate") || "TBD"} to ${value("endDate") || "TBD"}`;
  document.querySelector("#printContact").textContent = [value("email"), value("phone")].filter(Boolean).join(" / ") || "TBD";
  document.querySelector("#printTotal").textContent = money.format(packageTotal);
  document.querySelector("#printDeposit").textContent = money.format(deposit);
  document.querySelector("#printBalance").textContent = money.format(packageTotal - deposit);
  document.querySelector("#printNotes").textContent = value("notes") || "No additional notes.";

  document.querySelector("#printHead").innerHTML = "<th>Service</th><th>Quantity</th><th>Price</th><th>Total</th>";

  document.querySelector("#printLines").innerHTML = selectedLines().map((line) => `
    <tr>
      <td>${line.name}</td>
      <td>${line.qty} ${line.unit}</td>
      <td>${money.format(line.price)}</td>
      <td>${money.format(line.total)}</td>
    </tr>
  `).join("") || `<tr><td colspan="4">No services or setup fees selected.</td></tr>`;
}

function selectedServiceTotal() {
  return [...document.querySelectorAll(".service-row")].reduce((sum, row) => {
    const checked = row.querySelector(".include").checked;
    const qty = Number(row.querySelector(".qty").value) || 0;
    const price = Number(row.querySelector(".price").value) || 0;
    return sum + (checked ? qty * price : 0);
  }, 0);
}

function clearForm() {
  document.querySelectorAll("input, textarea").forEach((field) => {
    if (field.type === "checkbox") field.checked = false;
    else if (field.id === "client") field.value = "";
    else if (field.classList.contains("qty")) field.value = "1";
    else if (field.classList.contains("price") || field.classList.contains("cost")) return;
    else if (field.id === "deposit") field.value = "0";
    else field.value = "";
  });
  document.querySelector("#includeConsulting").checked = true;
  update();
}

renderServices();
document.addEventListener("input", update);
document.addEventListener("change", update);
document.querySelector("#printBtn").addEventListener("click", () => {
  update();
  window.print();
});
document.querySelector("#clearBtn").addEventListener("click", clearForm);
update();
