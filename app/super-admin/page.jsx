"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://edunova-academy-qkk5.onrender.com";
const NAV = [
  ["overview", "Command Centre", "◈"],
  ["users", "People & Access", "♙"],
  ["academics", "Academy Operations", "▤"],
  ["finance", "Finance & Commerce", "R"],
  ["ai", "AcadAI Governance", "✧"],
  ["audit", "Security & Audit", "⛨"],
  ["settings", "Platform Settings", "⚙"],
];

const money = (n) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

function Card({ label, value, hint, icon }) {
  return (
    <div className="sa-kpi">
      <div className="sa-kpi-top">
        <span>{label}</span>
        <b>{icon}</b>
      </div>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  );
}

export default function SuperAdminDashboard() {
  const [token, setToken] = useState("");
  const [me, setMe] = useState(null);
  const [section, setSection] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [finance, setFinance] = useState(null);
  const [ops, setOps] = useState(null);
  const [audit, setAudit] = useState([]);
  const [settings, setSettings] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const request = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {}),
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.detail || `Request failed (${response.status})`);
      return data;
    },
    [token]
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const [o, u, f, p, s, a, ai] = await Promise.all([
        request("/api/super-admin/overview"),
        request("/api/super-admin/users?page=1&page_size=100"),
        request("/api/super-admin/finance"),
        request("/api/super-admin/operations"),
        request("/api/super-admin/settings"),
        request("/api/super-admin/audit-logs?page=1&page_size=50"),
        request("/api/super-admin/ai"),
      ]);
      setOverview(o);
      setUsers(u.items || []);
      setFinance(f);
      setOps(p);
      setSettings(s);
      setAudit(a.items || []);
      setPrompt(ai.system_prompt || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [token, request]);

  useEffect(() => {
    const saved = window.sessionStorage.getItem("edunova_super_admin_token");
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (token) {
      request("/api/me")
        .then((u) => {
          if (u.role !== "super_admin")
            throw new Error("This account does not have Super Admin privileges.");
          setMe(u);
          loadAll();
        })
        .catch((e) => {
          setError(e.message);
          setToken("");
          window.sessionStorage.removeItem("edunova_super_admin_token");
        });
    }
  }, [token, request, loadAll]);

  async function login(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const data = await request("/api/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          role: "super_admin",
        }),
      });
      if (data.user?.role !== "super_admin")
        throw new Error("This account is not a Super Admin.");
      window.sessionStorage.setItem(
        "edunova_super_admin_token",
        data.access_token
      );
      setMe(data.user);
      setToken(data.access_token);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    window.sessionStorage.removeItem("edunova_super_admin_token");
    setToken("");
    setMe(null);
    setOverview(null);
  }

  async function runAction(path, method, body, success) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });
      setNotice(success);
      await loadAll();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const filteredUsers = useMemo(
    () =>
      users.filter((u) =>
        `${u.first_name} ${u.last_name} ${u.email} ${u.role}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [users, query]
  );

  const k = overview?.kpis || {};

  if (!token || !me)
    return (
      <main className="sa-login">
        <form onSubmit={login} className="sa-login-card">
          <div className="sa-brand-mark">E</div>
          <p className="sa-eyebrow">THINK EDUNOVA ACADEMY</p>
          <h1>Super Admin</h1>
          <p className="sa-muted">Secure platform command centre</p>
          <label>
            Email address
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && <div className="sa-error">{error}</div>}
          <button className="sa-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in securely"}
          </button>
          <small>Super Admin access only.</small>
        </form>
        <style jsx>{styles}</style>
      </main>
    );

  return (
    <div className="sa-shell">
      <aside className="sa-sidebar">
        <div className="sa-logo">
          <span>E</span>
          <div>
            <b>EduNova</b>
            <small>ACADEMY CONTROL</small>
          </div>
        </div>
        <div className="sa-nav-label">PLATFORM</div>
        {NAV.map(([id, label, icon]) => (
          <button
            key={id}
            className={`sa-nav ${section === id ? "active" : ""}`}
            onClick={() => setSection(id)}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </aside>
      <main className="sa-main">
        <header className="sa-topbar">
          <div>
            <span className="sa-breadcrumb">THINK EDUNOVA /</span>
            <b> {NAV.find((x) => x[0] === section)?.[1]}</b>
          </div>
          <div className="sa-top-actions">
            <span className="sa-env">
              {overview?.environment?.toUpperCase() || "ENV"}
            </span>
            <span>
              {me.first_name} {me.last_name}
            </span>
            <button onClick={logout} className="sa-logout">
              Sign out
            </button>
          </div>
        </header>
        <div className="sa-content">
          {error && <div className="sa-error">{error}</div>}
          {notice && <div className="sa-success">{notice}</div>}
          <div className="sa-page-heading">
            <div>
              <p className="sa-eyebrow">SUPER ADMINISTRATION</p>
              <h1>{NAV.find((x) => x[0] === section)?.[1]}</h1>
              <p className="sa-muted">
                Central oversight and governance for Think EduNova Academy.
              </p>
            </div>
            <button className="sa-outline" onClick={loadAll}>
              {busy ? "Refreshing…" : "↻ Refresh data"}
            </button>
          </div>

          {section === "overview" && overview && (
            <>
              <div className="sa-kpis">
                <Card
                  label="Total accounts"
                  value={k.total_users}
                  hint={`${k.active_users || 0} active`}
                  icon="♙"
                />
                <Card
                  label="Learners"
                  value={k.learners}
                  hint={`${k.parents || 0} parents`}
                  icon="▣"
                />
                <Card
                  label="Active tutors"
                  value={k.tutors}
                  hint={`${k.pending_tutor_applications || 0} pending`}
                  icon="✧"
                />
                <Card
                  label="Collected revenue"
                  value={money(k.collected_revenue)}
                  hint={`${money(k.outstanding_revenue)} outstanding`}
                  icon="R"
                />
                <Card
                  label="Courses"
                  value={k.courses}
                  hint="Across divisions"
                  icon="▤"
                />
                <Card
                  label="Upcoming lessons"
                  value={k.upcoming_sessions}
                  hint={`${k.sessions || 0} total`}
                  icon="◷"
                />
              </div>
              <section className="sa-panel">
                <div className="sa-panel-head">
                  <h2>Recent administrator activity</h2>
                  <button
                    className="sa-text-btn"
                    onClick={() => setSection("audit")}
                  >
                    View audit trail →
                  </button>
                </div>
                <AuditTable rows={overview.recent_activity || []} />
              </section>
            </>
          )}

          {section === "users" && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>People & access</h2>
                  <p className="sa-muted">Manage academy accounts.</p>
                </div>
              </div>
              <input
                className="sa-search"
                placeholder="Search…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="sa-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ACCOUNT</th>
                      <th>ROLE</th>
                      <th>STATUS</th>
                      <th>DIVISION</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <b>
                            {u.first_name} {u.last_name}
                          </b>
                          <small>{u.email}</small>
                        </td>
                        <td>
                          <span className="sa-role">{u.role}</span>
                        </td>
                        <td>
                          <span
                            className={
                              u.is_active
                                ? "sa-status active"
                                : "sa-status suspended"
                            }
                          >
                            {u.is_active ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td>{u.academic_level || u.grade_level || "—"}</td>
                        <td>
                          {u.role === "super_admin" ? (
                            "Protected"
                          ) : (
                            <button
                              className="sa-table-btn"
                              onClick={() => {
                                const reason = prompt(
                                  u.is_active
                                    ? "Reason for suspension"
                                    : "Reason for reactivation"
                                );
                                if (reason)
                                  runAction(
                                    `/api/super-admin/users/${u.id}/status`,
                                    "PATCH",
                                    { is_active: !u.is_active, reason },
                                    "Account status updated."
                                  );
                              }}
                            >
                              {u.is_active ? "Suspend" : "Reactivate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === "academics" && ops && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>Academy operations</h2>
                  <p className="sa-muted">Courses, sessions and resources.</p>
                </div>
              </div>
              <h3 className="sa-subheading">Tutor applications</h3>
              <SimpleTable
                headers={["Applicant", "Email", "Qualification", "Status"]}
                rows={(ops.tutor_applications || []).map((x) => [
                  x.name,
                  x.email,
                  x.qualification,
                  x.status,
                ])}
              />
              <h3 className="sa-subheading">Scheduled sessions</h3>
              <SimpleTable
                headers={["Subject", "Tutor", "Learner", "Date", "Status"]}
                rows={(ops.sessions || []).map((x) => [
                  x.subject,
                  x.tutor_email,
                  x.student_email,
                  x.date_time ? new Date(x.date_time).toLocaleString() : "—",
                  x.status,
                ])}
              />
            </section>
          )}

          {section === "finance" && finance && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>Finance & commerce</h2>
                  <p className="sa-muted">Invoice and transaction records.</p>
                </div>
              </div>
              <div className="sa-kpis compact">
                <Card
                  label="Collected"
                  value={money(finance.summary?.paid)}
                  hint="Invoices paid"
                  icon="R"
                />
                <Card
                  label="Outstanding"
                  value={money(finance.summary?.unpaid)}
                  hint="Unpaid balance"
                  icon="◷"
                />
                <Card
                  label="Invoices"
                  value={finance.summary?.invoice_count ?? "—"}
                  hint="Total"
                  icon="▤"
                />
                <Card
                  label="Transactions"
                  value={finance.summary?.transaction_count ?? "—"}
                  hint="Recorded"
                  icon="⇄"
                />
              </div>
              <h3 className="sa-subheading">Invoices</h3>
              <SimpleTable
                headers={["Invoice", "Family", "Amount", "Due", "Status"]}
                rows={(finance.invoices || []).map((x) => [
                  x.number,
                  x.family,
                  money(x.amount),
                  x.due_date ? new Date(x.due_date).toLocaleDateString() : "—",
                  x.status,
                ])}
              />
            </section>
          )}

          {section === "ai" && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>AcadAI governance</h2>
                  <p className="sa-muted">
                    Manage the academy-wide system instruction.
                  </p>
                </div>
              </div>
              <label className="sa-field-label">
                AcadAI system prompt
                <textarea
                  className="sa-textarea"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={12}
                />
              </label>
              <button
                className="sa-primary"
                disabled={busy}
                onClick={() =>
                  runAction(
                    "/api/super-admin/ai/prompt",
                    "PUT",
                    { system_prompt: prompt },
                    "AcadAI prompt saved."
                  )
                }
              >
                Save system prompt
              </button>
            </section>
          )}

          {section === "audit" && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>Security & audit trail</h2>
                  <p className="sa-muted">
                    Recorded administrative events.
                  </p>
                </div>
              </div>
              <AuditTable rows={audit} />
            </section>
          )}

          {section === "settings" && settings && (
            <section className="sa-panel">
              <div className="sa-panel-head">
                <div>
                  <h2>Platform configuration</h2>
                  <p className="sa-muted">
                    Changes are recorded in the audit trail.
                  </p>
                </div>
              </div>
              <label className="sa-field-label">
                Active academic term
                <input
                  className="sa-input"
                  value={settings.active_term || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, active_term: e.target.value })
                  }
                />
              </label>
              <label className="sa-field-label">
                Tutor commission split (%)
                <input
                  className="sa-input"
                  type="number"
                  min="0"
                  max="100"
                  value={settings.commission_split}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      commission_split: Number(e.target.value),
                    })
                  }
                />
              </label>
              {[
                ["popia_consent_required", "Require POPIA consent"],
                ["maintenance_mode", "Maintenance mode"],
                ["allow_registrations", "Allow new registrations"],
              ].map(([key, label]) => (
                <label className="sa-toggle" key={key}>
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={!!settings[key]}
                    onChange={(e) =>
                      setSettings({ ...settings, [key]: e.target.checked })
                    }
                  />
                </label>
              ))}
              <button
                className="sa-primary"
                disabled={busy}
                onClick={() =>
                  runAction(
                    "/api/super-admin/settings",
                    "PUT",
                    settings,
                    "Settings saved."
                  )
                }
              >
                Save platform settings
              </button>
            </section>
          )}
        </div>
      </main>
      <style jsx>{styles}</style>
    </div>
  );
}

function AuditTable({ rows }) {
  return (
    <div className="sa-table-wrap">
      <table>
        <thead>
          <tr>
            <th>TIME</th>
            <th>ACTOR</th>
            <th>ACTION</th>
            <th>DETAILS</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((x, i) => (
              <tr key={x.id || i}>
                <td>
                  {x.timestamp ? new Date(x.timestamp).toLocaleString() : "—"}
                </td>
                <td>{x.actor || "System"}</td>
                <td>{x.action}</td>
                <td>{x.details || "—"}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No audit events recorded yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function SimpleTable({ headers, rows }) {
  return (
    <div className="sa-table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{c ?? "—"}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length}>No records available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = `
:global(*){box-sizing:border-box}
.sa-shell{min-height:100vh;background:#f4f6fa;color:#172033;display:flex;font-family:Inter,ui-sans-serif,system-ui}
.sa-sidebar{width:258px;background:#0b1429;color:#dbe3f1;padding:25px 16px;display:flex;flex-direction:column;flex-shrink:0;min-height:100vh}
.sa-logo{display:flex;align-items:center;gap:12px;padding:0 10px 34px}
.sa-logo>span,.sa-brand-mark{width:42px;height:42px;border-radius:13px;background:#d5ad46;color:#0b1429;display:grid;place-items:center;font-weight:900;font-size:23px}
.sa-logo b{display:block;color:#fff;font-size:18px}
.sa-logo small{font-size:9px;letter-spacing:1.5px;color:#aab5c8}
.sa-nav-label{font-size:10px;letter-spacing:1.7px;color:#7f8da6;padding:0 12px 12px}
.sa-nav{width:100%;border:0;background:transparent;color:#aebbd0;text-align:left;padding:13px 12px;border-radius:9px;margin:3px 0;cursor:pointer;font-size:13px;display:flex;gap:13px;align-items:center}
.sa-nav span{width:18px;text-align:center;font-size:17px}
.sa-nav:hover,.sa-nav.active{background:#1b2b49;color:#fff}
.sa-nav.active{box-shadow:inset 3px 0 #d5ad46}
.sa-main{min-width:0;flex:1}
.sa-topbar{height:70px;background:#fff;border-bottom:1px solid #e7eaf0;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font-size:13px}
.sa-breadcrumb{font-size:10px;letter-spacing:1.2px;color:#9aa3b2}
.sa-top-actions{display:flex;align-items:center;gap:18px;color:#4c5669}
.sa-env,.sa-tag{font-size:9px;letter-spacing:1px;border-radius:20px;background:#fff5d9;color:#8a671b;padding:6px 9px;font-weight:800}
.sa-logout,.sa-outline,.sa-table-btn{border:1px solid #dce1e9;background:#fff;border-radius:7px;padding:8px 12px;color:#344057;cursor:pointer;font-size:12px}
.sa-content{max-width:1500px;margin:auto;padding:32px 36px 60px}
.sa-page-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:25px}
.sa-eyebrow{font-size:10px;font-weight:800;letter-spacing:1.8px;color:#ad8730;margin:0 0 8px}
.sa-page-heading h1,.sa-login-card h1{font-size:27px;letter-spacing:-.7px;margin:0 0 7px;color:#111c31}
.sa-muted{font-size:12px;color:#8791a2;margin:0}
.sa-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-bottom:18px}
.sa-kpis.compact{grid-template-columns:repeat(4,minmax(0,1fr));margin:20px 0}
.sa-kpi,.sa-panel{background:#fff;border:1px solid #e8ebf1;border-radius:12px;box-shadow:0 3px 12px rgba(25,39,65,.035)}
.sa-kpi{padding:18px 19px;min-width:0}
.sa-kpi-top{display:flex;justify-content:space-between;color:#7e899b;font-size:11px}
.sa-kpi-top b{color:#bd963c;font-size:17px}
.sa-kpi strong{display:block;font-size:25px;letter-spacing:-.6px;margin:12px 0 4px;color:#15213a}
.sa-kpi small{color:#929bab;font-size:10px}
.sa-panel{padding:21px;margin-bottom:17px;min-width:0}
.sa-panel-head{display:flex;align-items:center;justify-content:space-between;gap:15px;margin-bottom:17px}
.sa-panel h2{font-size:15px;margin:0;color:#1a2740}
.sa-table-wrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:11px;text-align:left}
th{font-size:9px;letter-spacing:1px;color:#929bad;font-weight:700;background:#fafbfd}
td,th{padding:12px 11px;border-bottom:1px solid #edf0f4;white-space:nowrap}
td{color:#536075}
td b{display:block;color:#202c43}
td small{display:block;color:#9aa3b2;margin-top:4px}
.sa-search,.sa-input{width:100%;border:1px solid #e0e5ed;border-radius:7px;padding:11px 12px;font-size:12px;outline:none;background:#fff;color:#202c43;margin-bottom:15px}
.sa-role{background:#f0f3f8;padding:5px 8px;border-radius:5px;font-size:10px}
.sa-status{font-size:10px;padding:5px 8px;border-radius:20px}
.sa-status.active{background:#e7f8ef;color:#25875c}
.sa-status.suspended{background:#fff0ed;color:#c25445}
.sa-table-btn{padding:6px 9px;font-size:10px}
.sa-primary{background:#cba447;border:1px solid #cba447;border-radius:7px;color:#142039;padding:11px 17px;font-weight:800;font-size:12px;cursor:pointer}
.sa-primary:hover{background:#d9b75f}
.sa-primary:disabled{opacity:.55;cursor:wait}
.sa-field-label{display:block;font-size:11px;font-weight:700;color:#4d5a70;margin:15px 0}
.sa-textarea{display:block;width:100%;margin-top:9px;border:1px solid #e0e5ed;border-radius:8px;padding:13px;font:12px/1.6 ui-monospace,monospace;color:#26344c;resize:vertical}
.sa-subheading{font-size:12px;margin:23px 0 10px}
.sa-toggle{display:flex;justify-content:space-between;align-items:center;padding:14px 2px;border-bottom:1px solid #edf0f4;font-size:12px;color:#4d5a70}
.sa-toggle input{accent-color:#bd963c;width:17px;height:17px}
.sa-error,.sa-success{padding:11px 14px;border-radius:8px;font-size:12px;margin-bottom:15px}
.sa-error{background:#fff0ed;color:#b34435}
.sa-success{background:#eaf8f0;color:#237a52}
.sa-login{min-height:100vh;background:radial-gradient(circle at 20% 20%,#1b3153,#0b1429 65%);display:grid;place-items:center;padding:20px;font-family:Inter,ui-sans-serif,system-ui}
.sa-login-card{width:min(420px,100%);background:#fff;padding:36px;border-radius:16px;box-shadow:0 24px 80px #0005}
.sa-login-card .sa-brand-mark{margin-bottom:22px}
.sa-login-card h1{font-size:29px}
.sa-login-card label{display:block;font-size:11px;font-weight:700;color:#526078;margin:18px 0}
.sa-login-card input{display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #dfe4eb;border-radius:7px;font-size:13px}
.sa-login-card .sa-primary{width:100%;margin:8px 0 14px}
.sa-login-card>small{display:block;color:#929bab;font-size:10px;line-height:1.5}
.sa-login-card .sa-muted{margin-bottom:24px}
`;