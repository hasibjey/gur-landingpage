// Mobile menu
const menu = document.getElementById('menu');
const menuBtn = document.getElementById('menu-btn');
const setMenu = (open) => {
  menu.classList.toggle('hidden', !open);
  menu.classList.toggle('flex', open);
  menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));

// FAQ accordion
document.querySelectorAll('.faq').forEach((btn) => {
  btn.addEventListener('click', () => {
    const hidden = btn.nextElementSibling.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', !hidden);
    btn.querySelector('span').textContent = hidden ? '+' : '−';
  });
});

// Product card button: select the matching product and refresh the order total.
document.querySelectorAll('[data-product]').forEach((link) => {
  link.addEventListener('click', () => {
    const checkbox = document.querySelector(`.product-check[value="${link.dataset.product}"]`);
    if (checkbox) {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
});

// Order calculation
const form = document.getElementById('order-form');
const msg = document.getElementById('form-msg');
const productRows = [...document.querySelectorAll('[data-product-row]')];
const summaryItems = document.getElementById('summary-items');
const subtotalElement = document.getElementById('subtotal');
const shippingElement = document.getElementById('shipping-cost');
const totalElement = document.getElementById('grand-total');

// Change this value if your delivery charge needs to be updated.
const SHIPPING_COST = 100;
const money = (amount) => `৳ ${new Intl.NumberFormat('bn-BD').format(amount)}`;

function calculateOrder() {
  let subtotal = 0;
  const selectedItems = [];

  productRows.forEach((row) => {
    const checkbox = row.querySelector('.product-check');
    const quantityInput = row.querySelector('.product-qty');
    quantityInput.disabled = !checkbox.checked;

    if (!checkbox.checked) return;

    const quantity = Math.max(1, Math.min(99, parseInt(quantityInput.value, 10) || 1));
    quantityInput.value = quantity;
    const price = Number(checkbox.dataset.price);
    const lineTotal = price * quantity;
    subtotal += lineTotal;

    selectedItems.push({
      name: checkbox.dataset.name,
      quantity,
      price,
      lineTotal
    });
  });

  const shipping = selectedItems.length ? SHIPPING_COST : 0;
  const total = subtotal + shipping;

  summaryItems.innerHTML = selectedItems.length
    ? selectedItems.map((item) => `
        <div class="flex justify-between gap-3">
          <span>${item.name} × ${new Intl.NumberFormat('bn-BD').format(item.quantity)}</span>
          <strong>${money(item.lineTotal)}</strong>
        </div>
      `).join('')
    : '<p class="text-stone-600">পণ্য নির্বাচন করলে এখানে হিসাব দেখাবে।</p>';

  subtotalElement.textContent = money(subtotal);
  shippingElement.textContent = money(shipping);
  totalElement.textContent = money(total);

  return { selectedItems, subtotal, shipping, total };
}

productRows.forEach((row) => {
  row.querySelector('.product-check').addEventListener('change', calculateOrder);
  row.querySelector('.product-qty').addEventListener('input', calculateOrder);
});
calculateOrder();

// Order form validation
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const order = calculateOrder();

  // Convert Bangla digits to English and remove spaces/dashes.
  const phone = String(data.get('phone') || '')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    .replace(/[\s-]/g, '');

  let error = '';
  if (!order.selectedItems.length) error = 'অন্তত একটি পণ্য নির্বাচন করুন।';
  else if (!/^01[3-9]\d{8}$/.test(phone)) error = 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।';

  // Demo: connect a backend here to submit and save the order.
  msg.textContent = error || `ফর্ম ঠিক আছে। মোট বিল ${money(order.total)}। এটি ডেমো, তাই অর্ডার এখনো পাঠানো হয়নি।`;
  msg.className = `text-center font-semibold ${error ? 'text-red-600' : 'text-leaf'}`;
});
