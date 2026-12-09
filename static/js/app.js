const root = document.getElementById('app');

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const api = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
};

const toast = (message) => {
  const node = document.createElement('div');
  node.className = 'toast';
  node.setAttribute('role', 'status');
  node.textContent = message;
  document.body.append(node);
  setTimeout(() => node.remove(), 3200);
};

const navItems = [
  ['dashboard', 'Overview'],
  ['requests', 'Requests'],
  ['new', 'New request'],
  ['approvals', 'Approvals'],
  ['vendors', 'Vendor performance'],
  ['vendor-search', 'Find vendors'],
  ['orders', 'Purchase orders'],
  ['analytics', 'Analytics'],
];

const viewTitles = {
  dashboard: 'Overview — PROCUREAI',
  requests: 'Requests — PROCUREAI',
  new: 'New request — PROCUREAI',
  approvals: 'Approvals — PROCUREAI',
  vendors: 'Vendor performance — PROCUREAI',
  'vendor-search': 'Find vendors — PROCUREAI',
  orders: 'Purchase orders — PROCUREAI',
  analytics: 'Analytics — PROCUREAI',
  detail: 'Request details — PROCUREAI',
  compare: 'Compare vendors — PROCUREAI',
};

function setTitle(viewKey) {
  const base = viewKey.split('/')[0];
  document.title = viewTitles[base] || 'PROCUREAI — Procurement Intelligence';
}

function toggleNav(force) {
  document.body.classList.toggle('nav-open', force);
}

function shell(user, view) {
  return `
    <div class="workspace">
      <header class="mobile-bar">
        <div class="brand">PROCURE<span>AI</span></div>
        <button class="mobile-menu-btn" type="button" onclick="toggleNav()" aria-label="Open navigation menu">Menu</button>
      </header>
      <aside class="sidebar" aria-label="Workspace navigation">
        <div class="sidebar-top">
          <div class="brand">PROCURE<span>AI</span></div>
          <button class="sidebar-close" type="button" onclick="toggleNav(false)" aria-label="Close navigation menu">×</button>
        </div>
        <nav class="nav">
          ${navItems
            .map(
              ([id, label]) =>
                `<button type="button" class="${view === id ? 'active' : ''}" onclick="go('${id}')">${label}</button>`
            )
            .join('')}
        </nav>
        <div class="user-card">
          <strong>${esc(user.name)}</strong>
          <span>${esc(user.role)}</span>
          <button type="button" class="button secondary" onclick="logout()">Sign out</button>
        </div>
      </aside>
      <main class="main" id="main" tabindex="-1"></main>
      ${assistantDock()}
    </div>
  `;
}

function assistantDock() {
  return `
    <button type="button" class="assistant-fab" onclick="toggleAssistant()" aria-label="Open procurement assistant">Ask AI</button>
    <aside class="assistant-panel" id="assistant-panel" aria-label="Procurement assistant">
      <div class="assistant-head">
        <div>
          <strong>Procurement Assistant</strong>
          <span class="muted" style="font-size:12px">Requests, vendors, and spend</span>
        </div>
        <button type="button" onclick="toggleAssistant(false)" aria-label="Close assistant">×</button>
      </div>
      <div class="assistant-messages" id="assistant-messages">
        <div class="assistant-message assistant">
          <strong>Procurement Assistant</strong>
          <p>Ask about open requests, vendor scores, pending approvals, or purchase orders.</p>
        </div>
      </div>
      <form class="assistant-form" onsubmit="sendAssistant(event)">
        <label class="sr-only" for="assistant-input" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)">Ask a procurement question</label>
        <input id="assistant-input" placeholder="Ask about requests or vendors..." autocomplete="off">
        <button type="submit" class="button" aria-label="Send message">Send</button>
      </form>
    </aside>
  `;
}

function toggleAssistant(force) {
  document.body.classList.toggle('assistant-open', force);
  if (document.body.classList.contains('assistant-open')) {
    document.getElementById('assistant-input')?.focus();
  }
}

async function sendAssistant(event) {
  event.preventDefault();
  const form = event.target;
  const input = document.getElementById('assistant-input');
  const submitBtn = form.querySelector('button[type="submit"]');
  const message = input.value.trim();
  if (!message || submitBtn?.disabled) return;

  const messages = document.getElementById('assistant-messages');
  messages.insertAdjacentHTML(
    'beforeend',
    `<div class="assistant-message user"><p>${esc(message)}</p></div>`
  );
  input.value = '';
  if (submitBtn) submitBtn.disabled = true;

  try {
    const result = await api('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
    messages.insertAdjacentHTML(
      'beforeend',
      `<div class="assistant-message assistant">
        <strong>Procurement Assistant</strong>
        <p>${esc(result.message)}</p>
        ${(result.actions || [])
          .map(
            (action) =>
              `<button type="button" class="assistant-action" onclick="location.href='${esc(action.route)}'">${esc(action.label)}</button>`
          )
          .join('')}
      </div>`
    );
    messages.scrollTop = messages.scrollHeight;
  } catch (error) {
    messages.insertAdjacentHTML(
      'beforeend',
      `<div class="assistant-message assistant"><p>${esc(error.message)}</p></div>`
    );
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function landing(authenticated) {
  document.title = 'PROCUREAI — Compare vendor bids and route approvals';
  const target = authenticated ? '/dashboard' : '/login';
  return `
    <div class="landing">
      <header class="landing-nav">
        <a class="landing-brand" href="/">PROCURE<span>AI</span></a>
        <nav class="landing-links" aria-label="Primary">
          <a href="#capabilities">Capabilities</a>
          <a href="#workflow">How it works</a>
        </nav>
        <div class="landing-actions">
          <a class="text-link" href="${target}">${authenticated ? 'Open workspace' : 'Sign in'}</a>
          <a class="button" href="${target}">${authenticated ? 'Go to dashboard' : 'Open workspace'}</a>
        </div>
        <button type="button" class="menu-button" onclick="document.body.classList.toggle('menu-open')" aria-label="Toggle menu">Menu</button>
      </header>

      <main>
        <section class="landing-hero">
          <div class="hero-copy">
            <h1>Compare vendor bids, flag risk, and approve purchase orders.</h1>
            <p>PROCUREAI scores supplier quotations against your budget and delivery timeline, surfaces commercial risks, and routes approvals to the right owner.</p>
            <div class="actions">
              <a class="button" href="${target}">${authenticated ? 'Open workspace' : 'Sign in to workspace'}</a>
              <a class="button secondary" href="#workflow">See the workflow</a>
            </div>
            <div class="hero-proof">
              <span>Built for procurement, finance, and operations teams:</span>
              <b>Deterministic vendor scoring</b>
              <b>Threshold-based approvals</b>
              <b>Odoo ERP order sync</b>
            </div>
          </div>

          <div class="preview-card" aria-label="Sample vendor decision summary">
            <div class="preview-top">
              <span>SAMPLE DECISION SUMMARY</span>
              <span class="badge done">LOW RISK</span>
            </div>
            <div class="preview-title">
              <span>Purchase request <span class="mono">PR-1001</span></span>
              <span>500 units</span>
            </div>
            <div class="preview-product">
              Industrial bearings
              <small>Target budget: ₹4,80,000</small>
            </div>
            <div class="analysis-line">
              <span>Price competitiveness</span>
              <b>94 / 100</b>
            </div>
            <div class="analysis-line">
              <span>Delivery lead time</span>
              <b>On schedule</b>
            </div>
            <div class="analysis-line">
              <span>Approval requirement</span>
              <b>Manager + Finance</b>
            </div>
            <div class="recommend">
              <div>
                <small>TOP SCORED SUPPLIER</small>
                <strong>ABC Industries</strong>
              </div>
              <div class="recommend-score">94<small>/100</small></div>
            </div>
          </div>
        </section>

        <section class="landing-section" id="capabilities">
          <div class="section-intro">
            <h2>One decision ledger from request to purchase order.</h2>
            <p>Every score, risk flag, and approval rule is transparent and auditable before money is committed.</p>
          </div>
          <div class="capability-layout">
            <article class="capability-lead">
              <div>
                <h3>Weighted vendor scoring and risk checks</h3>
                <p>Compare supplier quotes across price (35%), delivery performance (25%), reliability (20%), order accuracy (10%), and rating (10%). Budget, schedule, and supplier risks are flagged automatically before approval.</p>
              </div>
              <div>
                <a class="button secondary" href="${target}">Inspect vendor scoring</a>
              </div>
            </article>
            <div class="capability-list">
              <article class="capability-item">
                <h3>Role-based approval routing</h3>
                <p>Automatically determines whether a request is auto-approved, requires Manager sign-off, or requires Finance approval based on total spend.</p>
              </article>
              <article class="capability-item">
                <h3>Plain-language decision rationale</h3>
                <p>Summarizes why the recommended supplier ranked highest and calls out trade-offs in price or delivery lead time.</p>
              </article>
              <article class="capability-item">
                <h3>Direct ERP purchase order creation</h3>
                <p>Approved requests convert directly into Odoo purchase orders with vendor, quantity, and unit price pre-filled.</p>
              </article>
            </div>
          </div>
        </section>

        <section class="landing-section" id="workflow">
          <div class="section-intro">
            <h2>Four steps from intake to ERP order.</h2>
          </div>
          <div class="workflow-track">
            <div class="workflow-step">
              <span>01</span>
              <strong>Submit request</strong>
              <p>Capture product, quantity, unit budget, and required delivery date.</p>
            </div>
            <div class="workflow-step">
              <span>02</span>
              <strong>Score suppliers</strong>
              <p>Rank bids against historical reliability, accuracy, and delivery speed.</p>
            </div>
            <div class="workflow-step">
              <span>03</span>
              <strong>Review risk & approve</strong>
              <p>Route to Manager or Finance based on spend thresholds.</p>
            </div>
            <div class="workflow-step">
              <span>04</span>
              <strong>Generate PO</strong>
              <p>Create the purchase order in Odoo and record the reference.</p>
            </div>
          </div>
        </section>

        <section class="cta-section">
          <div>
            <h2>Ready to review open requests?</h2>
            <p>Sign in with a demo account to create a purchase request, compare vendor scores, and test approval routing.</p>
          </div>
          <a class="button" href="${target}">${authenticated ? 'Open workspace' : 'Sign in to workspace'}</a>
        </section>
      </main>

      <footer class="landing-footer">
        <b>PROCURE<span>AI</span></b>
        <span>Procurement intelligence and approval workspace</span>
      </footer>
    </div>
  `;
}

async function login() {
  document.title = 'Sign in — PROCUREAI';
  root.innerHTML = `
    <div class="login-wrap">
      <section class="login-art">
        <div class="login-mark">PROCUREAI</div>
        <div>
          <h1>Buy with clarity.</h1>
          <p>Review purchase requests, compare supplier bids, and route approvals in one auditable workspace.</p>
        </div>
        <div style="font-size:13px;color:var(--sidebar-text)">
          Demo accounts: <span class="mono">admin@demo.com</span>, <span class="mono">manager@demo.com</span>, <span class="mono">finance@demo.com</span>, <span class="mono">employee@demo.com</span> (password: <span class="mono">password</span>)
        </div>
      </section>
      <section class="login-panel">
        <form class="login-box" id="login-form">
          <h2>Sign in</h2>
          <p>Enter your workspace credentials to continue.</p>
          <div class="field">
            <label for="login-email">Email address</label>
            <input id="login-email" name="email" type="email" value="admin@demo.com" required autocomplete="email">
          </div>
          <div class="field">
            <label for="login-password">Password</label>
            <input id="login-password" name="password" type="password" value="password" required autocomplete="current-password">
          </div>
          <button type="submit" class="button" style="width:100%;margin-top:8px">Sign in to workspace</button>
          <div id="login-error" class="notice" style="display:none;margin-top:16px" role="alert"></div>
        </form>
      </section>
    </div>
  `;

  document.getElementById('login-form').onsubmit = async (event) => {
    event.preventDefault();
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(event.target));
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';
    }
    try {
      await api('/auth/login', { method: 'POST', body: JSON.stringify(data) });
      location.href = '/dashboard';
    } catch (error) {
      const node = document.getElementById('login-error');
      node.textContent = error.message;
      node.style.display = 'flex';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign in to workspace';
      }
    }
  };
}

function requestTable(items) {
  if (!items.length) {
    return `
      <div class="empty">
        <p>No purchase requests found for your account.</p>
        <button type="button" class="button" onclick="go('new')">Create purchase request</button>
      </div>
    `;
  }
  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Request</th>
            <th>Product</th>
            <th class="num">Unit budget</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (pr) => `
            <tr>
              <td><button type="button" class="link mono" onclick="go('detail/${encodeURIComponent(pr.id)}')">${esc(pr.id)}</button></td>
              <td>
                <strong>${esc(pr.product)}</strong>
                <div class="muted" style="font-size:12px">Qty <span class="num">${pr.quantity}</span></div>
              </td>
              <td class="num">${money(pr.budget)}</td>
              <td><span class="badge ${pr.status === 'PO_CREATED' ? 'done' : pr.status === 'REJECTED' ? 'no' : 'warn'}">${esc(pr.status.replaceAll('_', ' '))}</span></td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function dashboard() {
  const data = await api('/dashboard');
  return `
    <div class="topbar">
      <div>
        <h1>Procurement overview</h1>
        <p>Open requests, pending approvals, and supplier performance.</p>
      </div>
      <button type="button" class="button" onclick="go('new')">Create purchase request</button>
    </div>

    <div class="stats">
      ${[
        ['Requests', data.stats.total_prs],
        ['Needs review', data.stats.pending_approvals],
        ['Purchase orders', data.stats.po_created],
        ['Total spend', money(data.stats.total_spend)],
      ]
        .map(
          ([label, value]) => `
        <div class="stat">
          <span class="stat-label">${label}</span>
          <strong>${value}</strong>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="grid">
      <section class="panel">
        <div class="section-head">
          <h2>Recent requests</h2>
          <button type="button" class="link" onclick="go('requests')">View all</button>
        </div>
        ${requestTable(data.recent_requests)}
      </section>

      <section class="panel">
        <div class="section-head">
          <h2>Top vendors</h2>
          <button type="button" class="link" onclick="go('vendors')">Performance</button>
        </div>
        ${data.top_vendors
          .map(
            (v) => `
          <div class="list-row">
            <div>
              <strong>${esc(v.name)}</strong>
              <div class="muted" style="font-size:12px">${esc(v.category || 'Supplier')}</div>
            </div>
            <strong class="num" style="color:var(--accent)">${v.overall_score}/100</strong>
          </div>
        `
          )
          .join('')}
      </section>
    </div>
  `;
}

async function requests() {
  const items = await api('/purchase-requests');
  return `
    <div class="topbar">
      <div>
        <h1>Purchase requests</h1>
        <p>Track every request from vendor analysis to purchase order.</p>
      </div>
      <button type="button" class="button" onclick="go('new')">Create purchase request</button>
    </div>
    <section class="panel">${requestTable(items)}</section>
  `;
}

function form() {
  return `
    <div class="topbar">
      <div>
        <h1>New purchase request</h1>
        <p>Provide item details, unit budget, and delivery target to score suppliers.</p>
      </div>
    </div>
    <section class="panel">
      <form id="request-form">
        <div class="form-grid">
          <div class="field">
            <label for="pr-product">Product or service *</label>
            <input id="pr-product" name="product" required placeholder="e.g. Industrial bearings">
          </div>
          <div class="field">
            <label for="pr-category">Category</label>
            <select id="pr-category" name="category">
              <option>IT Hardware</option>
              <option>Software</option>
              <option>Office Supplies</option>
              <option>Services</option>
              <option>Other</option>
            </select>
          </div>
          <div class="field">
            <label for="pr-qty">Quantity *</label>
            <input id="pr-qty" name="quantity" type="number" min="1" required>
          </div>
          <div class="field">
            <label for="pr-budget">Budget per unit (₹) *</label>
            <input id="pr-budget" name="budget" type="number" min="1" step="0.01" required>
          </div>
          <div class="field">
            <label for="pr-date">Required delivery date *</label>
            <input id="pr-date" name="delivery_date" type="date" required>
          </div>
          <div class="field">
            <label for="pr-priority">Priority</label>
            <select id="pr-priority" name="priority">
              <option>Medium</option>
              <option>Low</option>
              <option>High</option>
              <option>Critical</option>
            </select>
          </div>
          <div class="field full">
            <label for="pr-desc">Specifications or constraints</label>
            <textarea id="pr-desc" name="description" rows="4" placeholder="Technical requirements, delivery notes, or vendor constraints"></textarea>
          </div>
        </div>
        <div class="actions" style="justify-content:flex-end;margin-top:20px">
          <button type="button" class="button secondary" onclick="go('requests')">Cancel</button>
          <button type="submit" class="button">Save and analyze</button>
        </div>
      </form>
    </section>
  `;
}

async function detail(id) {
  const pr = await api(`/purchase-requests/${id}`);
  let compareData = null;
  try {
    compareData = await api(`/purchase-requests/${id}/comparison`);
  } catch {
    compareData = null;
  }

  return `
    <div class="topbar">
      <div>
        <h1>${esc(pr.product)}</h1>
        <p><span class="mono">${esc(pr.id)}</span> · ${esc(pr.category)} · Qty <span class="num">${pr.quantity}</span> · ${money(pr.budget)} per unit</p>
      </div>
      <button type="button" class="button secondary" onclick="go('requests')">Back to requests</button>
    </div>

    <div class="hero-card">
      <span class="badge ${pr.status === 'PO_CREATED' ? 'done' : pr.status === 'REJECTED' ? 'no' : 'warn'}">${esc(pr.status.replaceAll('_', ' '))}</span>
      <h2>${pr.status === 'PO_CREATED' ? 'Purchase order created.' : pr.status === 'REJECTED' ? 'Request rejected.' : 'Ready for vendor review.'}</h2>
      <p>${esc(pr.description || 'No additional specifications provided.')}</p>
      ${
        pr.status === 'ANALYZING'
          ? `<button type="button" class="button" onclick="analyze('${esc(pr.id)}', this)">Run vendor analysis</button>`
          : pr.status === 'PENDING_APPROVAL'
            ? `<button type="button" class="button" onclick="go('compare/${encodeURIComponent(pr.id)}')">Review vendor recommendation</button>`
            : pr.po_id
              ? `<p class="mono" style="color:var(--status-ok);margin:0">PO reference: ${esc(pr.po_id)}</p>`
              : ''
      }
    </div>

    ${
      compareData
        ? `
      <section class="panel">
        <div class="section-head">
          <h2>Recommended supplier: ${esc(compareData.recommended?.vendor_name || 'N/A')}</h2>
          <span class="score">${compareData.recommended?.final_score || 0}<small class="muted" style="font-size:13px">/100</small></span>
        </div>
        <p class="muted" style="margin-bottom:16px">${esc(compareData.explanation)}</p>
        <button type="button" class="button secondary" onclick="go('compare/${encodeURIComponent(pr.id)}')">Open vendor comparison</button>
      </section>
    `
        : ''
    }
  `;
}

async function compare(id) {
  const data = await api(`/purchase-requests/${id}/comparison`);
  const rec = data.recommended;
  return `
    <div class="topbar">
      <div>
        <h1>Compare vendors</h1>
        <p><span class="mono">${esc(data.request.id)}</span> · ${esc(data.request.product)} · Qty <span class="num">${data.request.quantity}</span></p>
      </div>
      <button type="button" class="button secondary" onclick="go('detail/${encodeURIComponent(id)}')">Back to request</button>
    </div>

    <div class="hero-card">
      <span class="badge done">Recommended supplier</span>
      <h2>${esc(rec.vendor_name)} — <span class="num">${rec.final_score}/100</span></h2>
      <p>${esc(data.explanation)}</p>
      <div class="actions">
        <button type="button" class="button" onclick="approve('${esc(id)}', this)">Approve and create PO</button>
        <button type="button" class="button danger" onclick="reject('${esc(id)}', this)">Reject request</button>
      </div>
    </div>

    <section class="vendor-grid">
      ${data.vendors
        .map(
          (v) => `
        <article class="vendor ${v === rec ? 'recommended' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <h4>${esc(v.vendor_name)}</h4>
            <span class="badge ${v === rec ? 'done' : ''}">${v === rec ? 'Top choice' : 'Alternative'}</span>
          </div>
          <div class="score">${v.final_score}<small class="muted" style="font-size:13px"> / 100</small></div>
          <div class="muted num">${money(v.raw_price)} / unit · ${v.raw_delivery} days</div>
          <div><span class="badge ${v.risk_level === 'LOW' ? 'done' : v.risk_level === 'HIGH' || v.risk_level === 'CRITICAL' ? 'no' : 'warn'}">${esc(v.risk_level)} risk</span></div>
        </article>
      `
        )
        .join('')}
    </section>
  `;
}

async function approvals() {
  const items = await api('/approvals');
  return `
    <div class="topbar">
      <div>
        <h1>Approvals queue</h1>
        <p>Review recommended suppliers and authorize purchase orders.</p>
      </div>
    </div>
    <section class="panel">
      ${
        items.length
          ? items
              .map(
                (item) => `
            <div class="list-row">
              <div>
                <button type="button" class="link mono" onclick="go('detail/${encodeURIComponent(item.request.id)}')">${esc(item.request.id)}</button>
                <h3 style="margin:4px 0;font-size:16px;font-weight:600">${esc(item.request.product)}</h3>
                <span class="muted num">${esc(item.recommended.vendor_name)} · ${money(item.recommended.raw_price * item.request.quantity)} total</span>
              </div>
              <div class="actions">
                <span class="badge warn">${esc(item.required_approval.replaceAll('_', ' '))}</span>
                <button type="button" class="button" onclick="approve('${esc(item.request.id)}', this)">Approve and create PO</button>
                <button type="button" class="button danger" onclick="reject('${esc(item.request.id)}', this)">Reject</button>
              </div>
            </div>
          `
              )
              .join('')
          : `<div class="empty"><p>No requests are currently waiting for approval.</p><button type="button" class="button secondary" onclick="go('requests')">View all requests</button></div>`
      }
    </section>
  `;
}

async function vendors() {
  const items = await api('/vendors/performance');
  return `
    <div class="topbar">
      <div>
        <h1>Vendor performance</h1>
        <p>Historical reliability, order accuracy, delivery speed, and overall score.</p>
      </div>
      <button type="button" class="button secondary" onclick="go('vendor-search')">Find local vendors</button>
    </div>
    <section class="vendor-grid">
      ${items
        .map(
          (v) => `
        <article class="vendor">
          <span class="muted" style="font-size:12px;font-weight:600">${esc(v.category || 'Supplier')}</span>
          <h4>${esc(v.name)}</h4>
          <div class="score">${v.overall}<small class="muted" style="font-size:13px"> / 100</small></div>
          <div class="muted num">Reliability ${v.reliability}% · Accuracy ${v.accuracy}%</div>
          <div class="muted num">Delivery ${v.delivery}% · Rating ${v.rating}</div>
        </article>
      `
        )
        .join('')}
    </section>
  `;
}

async function vendorSearch() {
  return `
    <div class="topbar">
      <div>
        <h1>Find vendors</h1>
        <p>Search for nearby suppliers by product, category, and delivery location.</p>
      </div>
    </div>
    <section class="panel">
      <form id="vendor-search-form" onsubmit="searchVendors(event)">
        <div class="form-grid">
          <div class="field">
            <label for="vs-query">Product or service *</label>
            <input id="vs-query" name="query" required placeholder="e.g. bulk office chairs">
          </div>
          <div class="field">
            <label for="vs-location">Delivery location *</label>
            <input id="vs-location" name="location" required placeholder="e.g. Pune">
          </div>
          <div class="field">
            <label for="vs-radius">Search radius (metres)</label>
            <input id="vs-radius" name="radius" type="number" min="1" placeholder="Optional">
          </div>
        </div>
        <div class="actions" style="margin-top:16px">
          <button type="submit" class="button">Search vendors</button>
        </div>
      </form>
      <div id="vendor-results" style="margin-top:24px"></div>
    </section>
  `;
}

async function searchVendors(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const results = document.getElementById('vendor-results');
  results.innerHTML = '<div class="empty"><p>Searching location provider...</p></div>';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Searching...';
  }
  const params = new URLSearchParams(new FormData(form));
  try {
    const data = await api(`/vendors/search?${params}`);
    if (!data.results.length) {
      results.innerHTML = '<div class="empty"><p>No vendors matched this search. Try a broader query or larger radius.</p></div>';
      return;
    }
    results.innerHTML = `
      <div class="vendor-grid">
        ${data.results
          .map(
            (v) => `
          <article class="vendor">
            <h4>${esc(v.name || 'Unnamed vendor')}</h4>
            <div class="muted">${esc(v.formatted_address || v.vicinity || 'Address unavailable')}</div>
            ${v.rating ? `<div class="score">${v.rating}<small class="muted" style="font-size:13px"> rating</small></div>` : ''}
          </article>
        `
          )
          .join('')}
      </div>
    `;
  } catch (error) {
    results.innerHTML = `<div class="notice">${esc(error.message)}</div>`;
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Search vendors';
    }
  }
}

async function orders() {
  const items = await api('/purchase-orders');
  return `
    <div class="topbar">
      <div>
        <h1>Purchase orders</h1>
        <p>Orders synced from approved procurement decisions.</p>
      </div>
    </div>
    <section class="panel">
      ${
        items.length
          ? `
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Vendor</th>
                <th class="num">Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map(
                  (order) => `
                <tr>
                  <td class="mono"><strong>${esc(order.name || order.id)}</strong></td>
                  <td>${esc(order.partner_id?.[1] || 'Vendor')}</td>
                  <td class="num">${money(order.amount_total)}</td>
                  <td><span class="badge done">${esc(order.state || 'purchase')}</span></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
          : '<div class="empty"><p>No purchase orders are available for your role.</p></div>'
      }
    </section>
  `;
}

async function analytics() {
  const data = await api('/analytics');
  return `
    <div class="topbar">
      <div>
        <h1>Procurement analytics</h1>
        <p>Spend, order volume, and supplier risk distribution.</p>
      </div>
    </div>
    <div class="stats">
      ${[
        ['Spend', money(data.spend)],
        ['Purchase orders', data.purchase_order_count],
        ['Requests', data.request_count],
        ['Vendors', data.vendor_count],
      ]
        .map(
          ([label, value]) => `
        <div class="stat">
          <span class="stat-label">${label}</span>
          <strong>${value}</strong>
        </div>
      `
        )
        .join('')}
    </div>
    <section class="panel">
      <div class="section-head"><h2>Supplier risk distribution</h2></div>
      <p class="muted">${data.risk_distribution.low} vendors are in the low-risk band. ${data.risk_distribution.attention} require review.</p>
    </section>
  `;
}

async function render(view) {
  const main = document.getElementById('main');
  setTitle(view);
  main.innerHTML =
    '<div class="loading-screen" style="min-height:40vh"><span class="pulse" aria-hidden="true"></span><span>Loading view...</span></div>';
  try {
    let html =
      view === 'dashboard'
        ? await dashboard()
        : view === 'requests'
          ? await requests()
          : view === 'new'
            ? form()
            : view === 'approvals'
              ? await approvals()
              : view === 'vendors'
                ? await vendors()
                : view === 'vendor-search'
                  ? await vendorSearch()
                  : view === 'orders'
                    ? await orders()
                    : view === 'analytics'
                      ? await analytics()
                      : view.startsWith('detail/')
                        ? await detail(decodeURIComponent(view.slice(7)))
                        : await compare(decodeURIComponent(view.slice(8)));
    main.innerHTML = html;
    if (view === 'new') {
      document.getElementById('request-form').onsubmit = createRequest;
    }
  } catch (error) {
    main.innerHTML = `<div class="notice" role="alert">${esc(error.message)}</div>`;
  }
}

async function createRequest(event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn?.disabled) return;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
  }
  try {
    const data = Object.fromEntries(new FormData(event.target));
    const pr = await api('/purchase-requests', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    toast(`${pr.id} created`);
    go(`detail/${encodeURIComponent(pr.id)}`);
  } catch (error) {
    toast(error.message);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save and analyze';
    }
  }
}

async function analyze(id, btn) {
  if (btn?.disabled) return;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Analyzing...';
  }
  try {
    await api(`/purchase-requests/${id}/analyze`, { method: 'POST' });
    toast('Vendor analysis complete');
    go(`compare/${encodeURIComponent(id)}`);
  } catch (error) {
    toast(error.message);
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Run vendor analysis';
    }
  }
}

async function approve(id, btn) {
  if (btn?.disabled) return;
  if (!confirm('Approve this request and create a purchase order?')) return;
  const prev = btn?.textContent;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Approving...';
  }
  try {
    const result = await api(`/purchase-requests/${id}/approve`, { method: 'POST' });
    toast(`PO ${result.po_id} created`);
    go(`detail/${encodeURIComponent(id)}`);
  } catch (error) {
    toast(error.message);
    if (btn) {
      btn.disabled = false;
      btn.textContent = prev || 'Approve and create PO';
    }
  }
}

async function reject(id, btn) {
  if (btn?.disabled) return;
  const reason = prompt('Reason for rejection:');
  if (!reason?.trim()) return;
  const prev = btn?.textContent;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Rejecting...';
  }
  try {
    await api(`/purchase-requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    toast('Request rejected');
    go(`detail/${encodeURIComponent(id)}`);
  } catch (error) {
    toast(error.message);
    if (btn) {
      btn.disabled = false;
      btn.textContent = prev || 'Reject';
    }
  }
}

async function logout() {
  await api('/auth/logout', { method: 'POST' });
  location.hash = '';
  boot();
}

function go(view) {
  toggleNav(false);
  const target = `#${view}`;
  if (location.hash === target) {
    boot();
  } else {
    location.hash = target;
  }
}

async function boot() {
  try {
    const auth = await api('/auth/me');
    const path = location.pathname;
    if (!auth.authenticated) {
      if (path === '/' || path === '/index.html') {
        root.innerHTML = landing(false);
      } else {
        await login();
      }
      return;
    }
    if (path === '/' || path === '/index.html') {
      root.innerHTML = landing(true);
      return;
    }
    const view = location.hash.slice(1) || 'dashboard';
    root.innerHTML = shell(auth.user, view.split('/')[0]);
    await render(view);
  } catch (error) {
    root.innerHTML = `<div class="empty"><p>${esc(error.message)}</p></div>`;
  }
}

window.addEventListener('hashchange', boot);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleNav(false);
    toggleAssistant(false);
    document.body.classList.remove('menu-open');
  }
});

boot();
