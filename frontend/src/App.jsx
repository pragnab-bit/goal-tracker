import { useState, useEffect } from "react";
import { Target, Plus, Bell, CheckCircle, TrendingUp, Users, Trash2, Send, ChevronRight, Award, Calendar, RefreshCw } from "lucide-react";

const API = "http://localhost:3001/api";

const fetcher = async (url, opts = {}) => {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  return res.json();
};

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({});
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const notify = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [u, g, s] = await Promise.all([
        fetcher(`${API}/users`),
        fetcher(`${API}/goals`),
        fetcher(`${API}/stats`)
      ]);
      setUsers(Array.isArray(u) ? u : []);
      setGoals(Array.isArray(g) ? g : []);
      setStats(s || {});
    } catch (e) {
      notify("Cannot connect to backend. Is the server running?", "error");
    }
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, []);

  const filteredGoals = selectedUser
    ? goals.filter(g => g.userId === selectedUser)
    : goals;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif", color: "#e8e8f0" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
        .btn { cursor: pointer; border: none; outline: none; transition: all 0.2s; }
        .btn:hover { transform: translateY(-1px); }
        .card { background: #12121a; border: 1px solid #1e1e2e; border-radius: 16px; }
        .glow { box-shadow: 0 0 30px rgba(139,92,246,0.15); }
        input, select, textarea { background: #1a1a28; border: 1px solid #2a2a3e; color: #e8e8f0; border-radius: 10px; padding: 10px 14px; width: 100%; font-family: inherit; font-size: 14px; outline: none; }
        input:focus, select:focus, textarea:focus { border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139,92,246,0.15); }
        .progress-bar { height: 8px; background: #1e1e2e; border-radius: 10px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 10px; background: linear-gradient(90deg, #8b5cf6, #06b6d4); transition: width 0.6s ease; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: slideIn 0.4s ease forwards; }
        .tag { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        label { display: block; font-size: 12px; font-weight: 600; color: #7878a0; margin-bottom: 6px; letter-spacing: 0.5px; text-transform: uppercase; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 9999,
          padding: "12px 20px", borderRadius: 12, fontWeight: 600, fontSize: 14,
          background: toast.type === "error" ? "#3d1515" : "#0d2b1e",
          border: `1px solid ${toast.type === "error" ? "#7f1d1d" : "#14532d"}`,
          color: toast.type === "error" ? "#fca5a5" : "#86efac",
          animation: "slideIn 0.3s ease"
        }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {/* Sidebar */}
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <div style={{ width: 240, background: "#0d0d16", borderRight: "1px solid #1a1a2e", padding: "24px 16px", display: "flex", flexDirection: "column", position: "fixed", height: "100vh" }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Target size={18} color="white" />
              </div>
              <div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16, color: "#fff" }}>GoalPulse</div>
                <div style={{ fontSize: 10, color: "#5555a0" }}>WhatsApp Tracker</div>
              </div>
            </div>
          </div>

          {[
            { id: "dashboard", icon: TrendingUp, label: "Dashboard" },
            { id: "goals", icon: Target, label: "Goals" },
            { id: "users", icon: Users, label: "Users" },
          ].map(({ id, icon: Icon, label }) => (
            <button key={id} className="btn" onClick={() => setTab(id)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
              borderRadius: 10, marginBottom: 4, width: "100%", textAlign: "left",
              background: tab === id ? "rgba(139,92,246,0.15)" : "transparent",
              color: tab === id ? "#a78bfa" : "#6666a0",
              border: tab === id ? "1px solid rgba(139,92,246,0.3)" : "1px solid transparent",
              fontWeight: tab === id ? 600 : 400, fontSize: 14
            }}>
              <Icon size={16} /> {label}
            </button>
          ))}

          <div style={{ marginTop: "auto" }}>
            <div style={{ padding: "12px 14px", background: "#111120", borderRadius: 10, border: "1px solid #1a1a2e" }}>
              <div style={{ fontSize: 11, color: "#5555a0", marginBottom: 4 }}>Total Active Goals</div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, color: "#a78bfa" }}>{stats.activeGoals || 0}</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ marginLeft: 240, flex: 1, padding: "32px", maxWidth: "calc(100vw - 240px)" }}>
          
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <div>
              <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 28, fontWeight: 700, color: "#fff", marginBottom: 4 }}>
                {tab === "dashboard" ? "Dashboard" : tab === "goals" ? "All Goals" : "Users"}
              </h1>
              <p style={{ fontSize: 14, color: "#5555a0" }}>
                {tab === "dashboard" ? "Overview of all goals and milestones" : tab === "goals" ? "Track and manage individual goals" : "Manage registered users"}
              </p>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" onClick={loadAll} style={{ padding: "8px 14px", background: "#1a1a28", border: "1px solid #2a2a3e", borderRadius: 10, color: "#7878a0", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
              </button>
              {tab === "users" && (
                <button className="btn" onClick={() => setShowUserModal(true)} style={{ padding: "8px 16px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <Plus size={14} /> Add User
                </button>
              )}
              {tab === "goals" && (
                <button className="btn" onClick={() => setShowGoalModal(true)} style={{ padding: "8px 16px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <Plus size={14} /> New Goal
                </button>
              )}
            </div>
          </div>

          {/* Dashboard Tab */}
          {tab === "dashboard" && <Dashboard stats={stats} goals={goals} users={users} setTab={setTab} />}

          {/* Goals Tab */}
          {tab === "goals" && (
            <GoalsTab
              goals={filteredGoals}
              users={users}
              selectedUser={selectedUser}
              setSelectedUser={setSelectedUser}
              setShowGoalModal={setShowGoalModal}
              setShowProgressModal={setShowProgressModal}
              onRemind={async (goalId) => {
                const res = await fetcher(`${API}/goals/${goalId}/remind`, { method: "POST" });
                notify(res.success ? "📱 Reminder sent on WhatsApp!" : "Failed: " + res.error, res.success ? "success" : "error");
              }}
              onMilestone={async (goalId, milestoneId) => {
                const res = await fetcher(`${API}/goals/${goalId}/milestones/${milestoneId}`, { method: "PATCH" });
                if (res.success) { notify("🏆 Milestone completed! WhatsApp sent!"); loadAll(); }
                else notify("Error: " + res.error, "error");
              }}
              onDelete={async (goalId) => {
                if (!window.confirm("Delete this goal?")) return;
                await fetcher(`${API}/goals/${goalId}`, { method: "DELETE" });
                notify("Goal deleted"); loadAll();
              }}
              onRefresh={loadAll}
            />
          )}

          {/* Users Tab */}
          {tab === "users" && (
            <UsersTab users={users} goals={goals} onRefresh={loadAll} />
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showUserModal && (
        <Modal title="Register New User" onClose={() => setShowUserModal(false)}>
          <UserForm onSubmit={async (data) => {
            const res = await fetcher(`${API}/users`, { method: "POST", body: JSON.stringify(data) });
            if (res.success || res.user) { notify("User registered! 🎉"); setShowUserModal(false); loadAll(); }
            else notify(res.error || "Error registering user", "error");
          }} />
        </Modal>
      )}

      {/* Add Goal Modal */}
      {showGoalModal && (
        <Modal title="Create New Goal" onClose={() => setShowGoalModal(false)}>
          <GoalForm users={users} onSubmit={async (data) => {
            const res = await fetcher(`${API}/goals`, { method: "POST", body: JSON.stringify(data) });
            if (res.success) { notify("Goal created! WhatsApp sent! 📱"); setShowGoalModal(false); loadAll(); }
            else notify(res.error || "Error creating goal", "error");
          }} />
        </Modal>
      )}

      {/* Progress Modal */}
      {showProgressModal && (
        <Modal title="Update Progress" onClose={() => setShowProgressModal(null)}>
          <ProgressForm goal={showProgressModal} onSubmit={async (data) => {
            const res = await fetcher(`${API}/goals/${showProgressModal.id}/progress`, { method: "PATCH", body: JSON.stringify(data) });
            if (res.success) { notify("Progress updated! WhatsApp sent! 📱"); setShowProgressModal(null); loadAll(); }
            else notify(res.error || "Error", "error");
          }} />
        </Modal>
      )}
    </div>
  );
}

// ===== DASHBOARD =====
function Dashboard({ stats, goals, users, setTab }) {
  const recentGoals = [...goals].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers || 0, icon: Users, color: "#8b5cf6", bg: "rgba(139,92,246,0.1)" },
    { label: "Active Goals", value: stats.activeGoals || 0, icon: Target, color: "#06b6d4", bg: "rgba(6,182,212,0.1)" },
    { label: "Completed", value: stats.completedGoals || 0, icon: CheckCircle, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
    { label: "Milestones Done", value: `${stats.completedMilestones || 0}/${stats.totalMilestones || 0}`, icon: Award, color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card animate-in" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 12, color: "#5555a0", marginBottom: 8, fontWeight: 600 }}>{label}</div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: "#fff" }}>{value}</div>
              </div>
              <div style={{ width: 44, height: 44, background: bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={20} color={color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 16, marginBottom: 20, color: "#fff" }}>Recent Goals</div>
          {recentGoals.length === 0 ? (
            <div style={{ color: "#5555a0", fontSize: 14, textAlign: "center", padding: "20px 0" }}>No goals yet. Create one! 🎯</div>
          ) : recentGoals.map(goal => (
            <div key={goal.id} style={{ padding: "12px 0", borderBottom: "1px solid #1a1a2e", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{goal.title}</div>
                <div style={{ fontSize: 12, color: "#5555a0" }}>{goal.user?.name || "Unknown"}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#a78bfa" }}>{goal.progress}%</div>
                <StatusTag status={goal.status} />
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 16, marginBottom: 20, color: "#fff" }}>Users Overview</div>
          {users.length === 0 ? (
            <div style={{ color: "#5555a0", fontSize: 14, textAlign: "center", padding: "20px 0" }}>No users yet. Add one! 👤</div>
          ) : users.map(user => {
            const userGoals = goals.filter(g => g.userId === user.id);
            const avgProgress = userGoals.length ? Math.round(userGoals.reduce((s, g) => s + g.progress, 0) / userGoals.length) : 0;
            return (
              <div key={user.id} style={{ padding: "12px 0", borderBottom: "1px solid #1a1a2e" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: "#5555a0" }}>{user.phone} • {userGoals.length} goals</div>
                  </div>
                  <div style={{ fontWeight: 700, color: "#06b6d4", fontSize: 16 }}>{avgProgress}%</div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${avgProgress}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ===== GOALS TAB =====
function GoalsTab({ goals, users, selectedUser, setSelectedUser, setShowGoalModal, setShowProgressModal, onRemind, onMilestone, onDelete, onRefresh }) {
  return (
    <div>
      {/* Filter by user */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <button className="btn" onClick={() => setSelectedUser(null)} style={{
          padding: "6px 16px", borderRadius: 20, fontSize: 13, fontWeight: 500,
          background: !selectedUser ? "rgba(139,92,246,0.2)" : "#1a1a28",
          border: `1px solid ${!selectedUser ? "#8b5cf6" : "#2a2a3e"}`,
          color: !selectedUser ? "#a78bfa" : "#6666a0"
        }}>All Users</button>
        {users.map(u => (
          <button key={u.id} className="btn" onClick={() => setSelectedUser(u.id === selectedUser ? null : u.id)} style={{
            padding: "6px 16px", borderRadius: 20, fontSize: 13, fontWeight: 500,
            background: selectedUser === u.id ? "rgba(139,92,246,0.2)" : "#1a1a28",
            border: `1px solid ${selectedUser === u.id ? "#8b5cf6" : "#2a2a3e"}`,
            color: selectedUser === u.id ? "#a78bfa" : "#6666a0"
          }}>{u.name}</button>
        ))}
      </div>

      {goals.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: "center" }}>
          <Target size={48} color="#2a2a3e" style={{ marginBottom: 16 }} />
          <div style={{ color: "#5555a0", fontSize: 16 }}>No goals yet</div>
          <button className="btn" onClick={() => setShowGoalModal(true)} style={{ marginTop: 16, padding: "10px 24px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 600 }}>
            Create First Goal
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 16 }}>
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} onProgress={() => setShowProgressModal(goal)} onRemind={() => onRemind(goal.id)} onMilestone={onMilestone} onDelete={() => onDelete(goal.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function GoalCard({ goal, onProgress, onRemind, onMilestone, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const completedMilestones = goal.milestones.filter(m => m.completed).length;
  const daysLeft = goal.targetDate ? Math.ceil((new Date(goal.targetDate) - new Date()) / 86400000) : null;

  return (
    <div className="card animate-in" style={{ padding: 20, position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4, color: "#fff" }}>{goal.title}</div>
          <div style={{ fontSize: 12, color: "#5555a0" }}>{goal.user?.name || "Unknown user"}</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <StatusTag status={goal.status} />
          <button className="btn" onClick={onDelete} style={{ padding: 4, background: "transparent", border: "none", color: "#3a3a5a" }}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {goal.description && <div style={{ fontSize: 13, color: "#7878a0", marginBottom: 12 }}>{goal.description}</div>}

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: "#5555a0" }}>Progress</span>
          <span style={{ fontWeight: 700, color: "#a78bfa" }}>{goal.progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${goal.progress}%` }} />
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {daysLeft !== null && (
          <span className="tag" style={{ background: daysLeft < 0 ? "rgba(239,68,68,0.15)" : daysLeft < 7 ? "rgba(245,158,11,0.15)" : "rgba(6,182,212,0.1)", color: daysLeft < 0 ? "#f87171" : daysLeft < 7 ? "#fbbf24" : "#67e8f9" }}>
            <Calendar size={10} style={{ marginRight: 4 }} />
            {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
          </span>
        )}
        {goal.milestones.length > 0 && (
          <span className="tag" style={{ background: "rgba(139,92,246,0.1)", color: "#a78bfa" }}>
            <Award size={10} style={{ marginRight: 4 }} />
            {completedMilestones}/{goal.milestones.length} milestones
          </span>
        )}
        <span className="tag" style={{ background: "rgba(16,185,129,0.1)", color: "#6ee7b7" }}>
          <Bell size={10} style={{ marginRight: 4 }} />
          {goal.reminderFrequency}
        </span>
      </div>

      {/* Milestones */}
      {goal.milestones.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <button className="btn" onClick={() => setExpanded(!expanded)} style={{ background: "transparent", border: "none", color: "#5555a0", fontSize: 12, display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            <ChevronRight size={12} style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "0.2s" }} />
            {expanded ? "Hide" : "Show"} milestones
          </button>
          {expanded && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
              {goal.milestones.map(m => (
                <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: m.completed ? "rgba(16,185,129,0.08)" : "#1a1a28", borderRadius: 8, border: `1px solid ${m.completed ? "rgba(16,185,129,0.2)" : "#2a2a3e"}` }}>
                  <button className="btn" onClick={() => !m.completed && onMilestone(goal.id, m.id)} style={{
                    width: 18, height: 18, borderRadius: "50%", border: `2px solid ${m.completed ? "#10b981" : "#3a3a5a"}`,
                    background: m.completed ? "#10b981" : "transparent", display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: m.completed ? "default" : "pointer", flexShrink: 0
                  }}>
                    {m.completed && <CheckCircle size={10} color="white" />}
                  </button>
                  <span style={{ fontSize: 12, color: m.completed ? "#6ee7b7" : "#a0a0c0", textDecoration: m.completed ? "line-through" : "none" }}>{m.title}</span>
                  {m.targetDate && <span style={{ fontSize: 10, color: "#4a4a70", marginLeft: "auto" }}>{new Date(m.targetDate).toLocaleDateString()}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn" onClick={onProgress} style={{ flex: 1, padding: "8px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 8, color: "#a78bfa", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <TrendingUp size={13} /> Update
        </button>
        <button className="btn" onClick={onRemind} style={{ flex: 1, padding: "8px", background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)", borderRadius: 8, color: "#67e8f9", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Send size={13} /> Remind
        </button>
      </div>
    </div>
  );
}

// ===== USERS TAB =====
function UsersTab({ users, goals, onRefresh }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
      {users.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: "center", gridColumn: "1/-1" }}>
          <Users size={48} color="#2a2a3e" style={{ marginBottom: 16 }} />
          <div style={{ color: "#5555a0" }}>No users registered yet</div>
        </div>
      ) : users.map(user => {
        const userGoals = goals.filter(g => g.userId === user.id);
        const active = userGoals.filter(g => g.status === "active").length;
        const done = userGoals.filter(g => g.status === "completed").length;
        const avg = userGoals.length ? Math.round(userGoals.reduce((s, g) => s + g.progress, 0) / userGoals.length) : 0;
        return (
          <div key={user.id} className="card animate-in" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, color: "#fff" }}>
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16, color: "#fff" }}>{user.name}</div>
                <div style={{ fontSize: 12, color: "#5555a0" }}>{user.phone}</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[["Active", active, "#06b6d4"], ["Done", done, "#10b981"], ["Avg%", avg, "#a78bfa"]].map(([l, v, c]) => (
                <div key={l} style={{ background: "#1a1a28", padding: "10px 8px", borderRadius: 10, textAlign: "center" }}>
                  <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: 20, color: c }}>{v}</div>
                  <div style={{ fontSize: 10, color: "#5555a0" }}>{l}</div>
                </div>
              ))}
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${avg}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ===== MODALS =====
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card glow" style={{ width: "100%", maxWidth: 480, padding: 28, animation: "slideIn 0.3s ease", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: "#fff" }}>{title}</h2>
          <button className="btn" onClick={onClose} style={{ background: "#1a1a28", border: "1px solid #2a2a3e", borderRadius: 8, padding: "6px 12px", color: "#5555a0", fontSize: 13 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function UserForm({ onSubmit }) {
  const [form, setForm] = useState({ name: "", phone: "" });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div><label>Full Name</label><input placeholder="e.g. Arjun Sharma" value={form.name} onChange={set("name")} /></div>
      <div><label>WhatsApp Number (Indian)</label><input placeholder="e.g. 9876543210 or +919876543210" value={form.phone} onChange={set("phone")} /></div>
      <button className="btn" onClick={() => onSubmit(form)} style={{ padding: "12px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 15, marginTop: 8 }}>
        Register User 🚀
      </button>
    </div>
  );
}

function GoalForm({ users, onSubmit }) {
  const [form, setForm] = useState({ userId: "", title: "", description: "", targetDate: "", reminderFrequency: "weekly", milestones: [] });
  const [milestoneInput, setMilestoneInput] = useState("");
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const addMilestone = () => {
    if (!milestoneInput.trim()) return;
    setForm(f => ({ ...f, milestones: [...f.milestones, { title: milestoneInput.trim(), targetDate: "" }] }));
    setMilestoneInput("");
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <label>User</label>
        <select value={form.userId} onChange={set("userId")}>
          <option value="">Select a user...</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.phone})</option>)}
        </select>
      </div>
      <div><label>Goal Title</label><input placeholder="e.g. Learn React in 3 months" value={form.title} onChange={set("title")} /></div>
      <div><label>Description (Optional)</label><textarea placeholder="Describe the goal..." rows={2} value={form.description} onChange={set("description")} style={{ resize: "vertical" }} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div><label>Target Date</label><input type="date" value={form.targetDate} onChange={set("targetDate")} /></div>
        <div>
          <label>Reminder Frequency</label>
          <select value={form.reminderFrequency} onChange={set("reminderFrequency")}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      </div>
      <div>
        <label>Milestones</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <input placeholder="Add a milestone..." value={milestoneInput} onChange={e => setMilestoneInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addMilestone()} />
          <button className="btn" onClick={addMilestone} style={{ padding: "8px 14px", background: "#8b5cf6", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, whiteSpace: "nowrap" }}>+ Add</button>
        </div>
        {form.milestones.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", background: "#1a1a28", borderRadius: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, flex: 1 }}>{m.title}</span>
            <button className="btn" onClick={() => setForm(f => ({ ...f, milestones: f.milestones.filter((_, idx) => idx !== i) }))} style={{ background: "transparent", border: "none", color: "#5555a0", fontSize: 16 }}>×</button>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => onSubmit(form)} style={{ padding: "12px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 15 }}>
        Create Goal & Notify via WhatsApp 📱
      </button>
    </div>
  );
}

function ProgressForm({ goal, onSubmit }) {
  const [progress, setProgress] = useState(goal.progress);
  const [note, setNote] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ padding: 14, background: "#1a1a28", borderRadius: 10 }}>
        <div style={{ fontWeight: 600, color: "#fff", marginBottom: 4 }}>{goal.title}</div>
        <div style={{ fontSize: 13, color: "#5555a0" }}>Current: {goal.progress}%</div>
      </div>
      <div>
        <label>New Progress: {progress}%</label>
        <input type="range" min={0} max={100} step={5} value={progress} onChange={e => setProgress(Number(e.target.value))} style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }} />
        <div className="progress-bar" style={{ marginTop: 8 }}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div><label>Note (Optional)</label><input placeholder="What did you accomplish?" value={note} onChange={e => setNote(e.target.value)} /></div>
      <button className="btn" onClick={() => onSubmit({ progress, note })} style={{ padding: "12px", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 15 }}>
        Update & Notify 📱
      </button>
    </div>
  );
}

function StatusTag({ status }) {
  const colors = { active: ["rgba(6,182,212,0.15)", "#67e8f9"], completed: ["rgba(16,185,129,0.15)", "#6ee7b7"], paused: ["rgba(245,158,11,0.15)", "#fbbf24"] };
  const [bg, color] = colors[status] || colors.active;
  return <span className="tag" style={{ background: bg, color }}>{status}</span>;
}
