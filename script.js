/* ============================================
   FINCALC INDIA — CALCULATOR LOGIC
   ============================================ */

// ──────────────────────────────────────────
// UTILITIES
// ──────────────────────────────────────────
const fmt = (n) =>
  '₹' + Number(n.toFixed(2)).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function showToast(msg = 'Copied to clipboard!') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast()).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast();
  });
}

// ──────────────────────────────────────────
// TAB NAVIGATION
// ──────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;

    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    document.getElementById('tab-' + tab).classList.add('active');
  });
});

// ──────────────────────────────────────────
// GST CALCULATOR
// ──────────────────────────────────────────
let gstRate = 5;
let gstMode = 'exclusive'; // exclusive = add GST, inclusive = remove GST

// Chip selection
const chips = document.querySelectorAll('#gst-rate-chips .chip');
const customRateInput = document.getElementById('gst-custom-rate');

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    if (chip.dataset.rate === 'custom') {
      customRateInput.classList.remove('hidden');
      gstRate = parseFloat(customRateInput.value) || 0;
    } else {
      customRateInput.classList.add('hidden');
      gstRate = parseFloat(chip.dataset.rate);
    }
  });
});

customRateInput.addEventListener('input', () => {
  gstRate = parseFloat(customRateInput.value) || 0;
});

// Set default chip (18%)
document.querySelector('[data-rate="5"]').classList.add('active');

// Toggle exclusive/inclusive
document.getElementById('gst-excl-btn').addEventListener('click', () => {
  gstMode = 'exclusive';
  document.getElementById('gst-excl-btn').classList.add('active');
  document.getElementById('gst-incl-btn').classList.remove('active');
});
document.getElementById('gst-incl-btn').addEventListener('click', () => {
  gstMode = 'inclusive';
  document.getElementById('gst-incl-btn').classList.add('active');
  document.getElementById('gst-excl-btn').classList.remove('active');
});

document.getElementById('gst-calc-btn').addEventListener('click', calculateGST);
document.getElementById('gst-amount').addEventListener('keydown', e => {
  if (e.key === 'Enter') calculateGST();
});

function calculateGST() {
  const amountInput = parseFloat(document.getElementById('gst-amount').value);
  if (isNaN(amountInput) || amountInput <= 0) {
    alert('Please enter a valid amount greater than 0.');
    return;
  }

  let base, totalGST, finalAmount;

  if (gstMode === 'exclusive') {
    // Amount is pre-GST, we add GST
    base = amountInput;
    totalGST = base * gstRate / 100;
    finalAmount = base + totalGST;
  } else {
    // Amount includes GST, we extract it
    base = amountInput / (1 + gstRate / 100);
    totalGST = amountInput - base;
    finalAmount = amountInput;
  }

  const halfRate = gstRate / 2;
  const cgst = totalGST / 2;
  const sgst = totalGST / 2;

  // Update DOM
  document.getElementById('cgst-rate-label').textContent = halfRate;
  document.getElementById('sgst-rate-label').textContent = halfRate;
  document.getElementById('gst-base').textContent = fmt(base);
  document.getElementById('gst-cgst').textContent = fmt(cgst);
  document.getElementById('gst-sgst').textContent = fmt(sgst);
  document.getElementById('gst-total-tax').textContent = fmt(totalGST);
  document.getElementById('gst-final').textContent = fmt(finalAmount);
  document.getElementById('gst-igst').textContent = fmt(totalGST) + ' (full ' + gstRate + '%)';

  // Show result
  document.querySelector('#gst-result-card .result-placeholder').classList.add('hidden');
  document.querySelector('#gst-result-card .result-content').classList.remove('hidden');

  // Store for copy
  document.getElementById('gst-copy-btn')._copyData = {
    base, cgst, sgst, totalGST, finalAmount, gstRate,
    mode: gstMode === 'exclusive' ? 'GST Added' : 'GST Removed'
  };
}

document.getElementById('gst-copy-btn').addEventListener('click', function () {
  const d = this._copyData;
  if (!d) return;
  const text = `GST Calculation (${d.mode} @ ${d.gstRate}%)\n` +
    `Base Amount:   ${fmt(d.base)}\n` +
    `CGST (${d.gstRate / 2}%):    ${fmt(d.cgst)}\n` +
    `SGST (${d.gstRate / 2}%):    ${fmt(d.sgst)}\n` +
    `Total GST:     ${fmt(d.totalGST)}\n` +
    `Final Amount:  ${fmt(d.finalAmount)}\n` +
    `\nCalculated using FinCalc India — https://fincalcindia.vercel.app`;
  copyText(text);
});

// ──────────────────────────────────────────
// EMI CALCULATOR
// ──────────────────────────────────────────
let tenureUnit = 'years';

document.getElementById('tenure-yr').addEventListener('click', () => {
  tenureUnit = 'years';
  document.getElementById('tenure-yr').classList.add('active');
  document.getElementById('tenure-mo').classList.remove('active');
});
document.getElementById('tenure-mo').addEventListener('click', () => {
  tenureUnit = 'months';
  document.getElementById('tenure-mo').classList.add('active');
  document.getElementById('tenure-yr').classList.remove('active');
});

document.getElementById('emi-calc-btn').addEventListener('click', calculateEMI);
['emi-principal', 'emi-rate', 'emi-tenure'].forEach(id => {
  document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Enter') calculateEMI();
  });
});

let emiChartInstance = null;

function calculateEMI() {
  const principal = parseFloat(document.getElementById('emi-principal').value);
  const annualRate = parseFloat(document.getElementById('emi-rate').value);
  const tenureVal = parseFloat(document.getElementById('emi-tenure').value);

  if (isNaN(principal) || principal <= 0) { alert('Enter a valid loan amount.'); return; }
  if (isNaN(annualRate) || annualRate <= 0) { alert('Enter a valid interest rate.'); return; }
  if (isNaN(tenureVal) || tenureVal <= 0) { alert('Enter a valid tenure.'); return; }

  const months = tenureUnit === 'years' ? tenureVal * 12 : tenureVal;
  const r = annualRate / 12 / 100;

  let emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    emi = principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  // Update DOM
  document.getElementById('emi-monthly').textContent = fmt(emi);
  document.getElementById('emi-principal-out').textContent = fmt(principal);
  document.getElementById('emi-interest-out').textContent = fmt(totalInterest);
  document.getElementById('emi-total-out').textContent = fmt(totalPayment);

  // Show result
  document.querySelector('#emi-result-card .result-placeholder').classList.add('hidden');
  document.querySelector('#emi-result-card .result-content').classList.remove('hidden');

  // Draw donut chart
  drawDonut(principal, totalInterest);

  // Store for copy
  document.getElementById('emi-copy-btn')._copyData = {
    emi, principal, totalInterest, totalPayment,
    months, annualRate
  };
}

function drawDonut(principal, interest) {
  const canvas = document.getElementById('emi-chart');
  const ctx = canvas.getContext('2d');
  const size = 180;
  const cx = size / 2, cy = size / 2, r = 70, innerR = 44;
  const total = principal + interest;
  const principalAngle = (principal / total) * 2 * Math.PI;

  ctx.clearRect(0, 0, size, size);

  // Interest arc (orange)
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI / 2 + principalAngle, -Math.PI / 2 + 2 * Math.PI);
  ctx.fillStyle = '#F97316';
  ctx.fill();

  // Principal arc (green)
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + principalAngle);
  ctx.fillStyle = '#00D084';
  ctx.fill();

  // Inner circle (donut hole)
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, 2 * Math.PI);
  ctx.fillStyle = '#1A2744';
  ctx.fill();

  // Center text
  const pct = Math.round(principal / total * 100);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Space Grotesk, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pct + '%', cx, cy - 8);
  ctx.font = '10px Inter, sans-serif';
  ctx.fillStyle = '#8892A4';
  ctx.fillText('principal', cx, cy + 9);
}

document.getElementById('emi-copy-btn').addEventListener('click', function () {
  const d = this._copyData;
  if (!d) return;
  const text = `EMI Calculation\n` +
    `Loan Amount:     ${fmt(d.principal)}\n` +
    `Interest Rate:   ${d.annualRate}% p.a.\n` +
    `Tenure:          ${d.months} months\n` +
    `Monthly EMI:     ${fmt(d.emi)}\n` +
    `Total Interest:  ${fmt(d.totalInterest)}\n` +
    `Total Payment:   ${fmt(d.totalPayment)}\n` +
    `\nCalculated using FinCalc India`;
  copyText(text);
});

// ──────────────────────────────────────────
// BILL SPLITTER
// ──────────────────────────────────────────
let personCounter = 2;

document.getElementById('add-person-btn').addEventListener('click', addPerson);

function addPerson() {
  personCounter++;
  const list = document.getElementById('people-list');
  const row = document.createElement('div');
  row.className = 'person-row';
  row.dataset.id = personCounter;
  row.innerHTML = `
    <input class="person-name" type="text" placeholder="Person ${personCounter}" value="Person ${personCounter}" />
    <input class="person-share" type="number" placeholder="1" value="1" min="0.1" step="0.1" />
    <span class="share-label">share</span>
    <button class="remove-person" title="Remove">✕</button>
  `;
  list.appendChild(row);
  bindRemoveButtons();
}

function bindRemoveButtons() {
  document.querySelectorAll('.remove-person').forEach(btn => {
    btn.onclick = function () {
      const rows = document.querySelectorAll('.person-row');
      if (rows.length <= 1) { alert('You need at least 1 person.'); return; }
      this.closest('.person-row').remove();
    };
  });
}
bindRemoveButtons();

document.getElementById('split-calc-btn').addEventListener('click', calculateSplit);
document.getElementById('split-total').addEventListener('keydown', e => {
  if (e.key === 'Enter') calculateSplit();
});

function calculateSplit() {
  const total = parseFloat(document.getElementById('split-total').value);
  const tipPct = parseFloat(document.getElementById('split-tip').value) || 0;

  if (isNaN(total) || total <= 0) { alert('Enter a valid bill amount.'); return; }

  const tipAmount = total * tipPct / 100;
  const grandTotal = total + tipAmount;

  const rows = document.querySelectorAll('.person-row');
  const people = [];
  rows.forEach(row => {
    const name = row.querySelector('.person-name').value.trim() || 'Person';
    const share = parseFloat(row.querySelector('.person-share').value) || 1;
    people.push({ name, share });
  });

  const totalShares = people.reduce((acc, p) => acc + p.share, 0);

  const resultsList = document.getElementById('split-results-list');
  resultsList.innerHTML = '';
  let copyLines = '';

  people.forEach(p => {
    const amount = (p.share / totalShares) * grandTotal;
    const div = document.createElement('div');
    div.className = 'split-person-result';
    div.innerHTML = `<span class="split-name">${p.name}</span><span class="split-amount">${fmt(amount)}</span>`;
    resultsList.appendChild(div);
    copyLines += `${p.name}: ${fmt(amount)}\n`;
  });

  document.getElementById('split-subtotal').textContent = fmt(total);
  document.getElementById('split-tip-amount').textContent = fmt(tipAmount);
  document.getElementById('split-grand').textContent = fmt(grandTotal);

  document.querySelector('#split-result-card .result-placeholder').classList.add('hidden');
  document.querySelector('#split-result-card .result-content').classList.remove('hidden');

  document.getElementById('split-copy-btn')._copyData =
    `Bill Split\nTotal Bill: ${fmt(total)}\nTip (${tipPct}%): ${fmt(tipAmount)}\nGrand Total: ${fmt(grandTotal)}\n\n${copyLines}\nCalculated using FinCalc India`;
}

document.getElementById('split-copy-btn').addEventListener('click', function () {
  if (this._copyData) copyText(this._copyData);
});
