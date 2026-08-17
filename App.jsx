import { useState, useEffect, useMemo } from "react";
import {
  Mail,
  CalendarCheck,
  Database,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  ChevronRight,
  Activity,
  Users,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

// Đường link Google Apps Script Web App API bạn vừa tạo
const API_URL = "https://script.google.com/macros/s/AKfycbx7ep1cJsvAQosC4fHc0gBxRSVSYtOFZE6qCcGeJQUtO0J_yw653usfgDLiQvkpAUdx/exec";

const STATUS_STYLES = {
  sent: { label: "Sent", color: "#3FB950", Icon: CheckCircle2 },
  pending: { label: "Pending", color: "#D29922", Icon: Clock },
  failed: { label: "Failed", color: "#F85149", Icon: XCircle },
  booked: { label: "Booked", color: "#3FB950", Icon: CheckCircle2 },
  rescheduled: { label: "Rescheduled", color: "#58A6FF", Icon: Clock },
  cancelled: { label: "Cancelled", color: "#F85149", Icon: XCircle },
};

function StatusPill({ status }) {
  const normalized = (status || "").toString().toLowerCase().trim();
  const s = STATUS_STYLES[normalized] ?? {
    label: status || "N/A",
    color: "#8B949E",
    Icon: Clock,
  };
  const { Icon } = s;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ backgroundColor: `${s.color}1A`, color: s.color }}
    >
      <Icon size={12} strokeWidth={2.5} />
      {s.label}
    </span>
  );
}

function StatCard({ label, value, sub, Icon }) {
  return (
    <div
      className="flex-1 rounded-xl p-5"
      style={{ backgroundColor: "#161B22", border: "1px solid #262C36" }}
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs uppercase tracking-wider"
          style={{ color: "#8B949E", fontFamily: "'JetBrains Mono', monospace" }}
        >
          {label}
        </span>
        <Icon size={16} color="#8B949E" />
      </div>
      <div
        className="text-2xl font-semibold"
        style={{ color: "#E6E8EB", fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: "#3FB950" }}>
        {sub}
      </div>
    </div>
  );
}

function PipelineStrip() {
  const nodes = [
    { label: "Email nhận vào", Icon: Mail },
    { label: "Auto phản hồi", Icon: Activity },
    { label: "Đặt lịch hẹn", Icon: CalendarCheck },
    { label: "Lưu vào Sheet", Icon: Database },
  ];
  return (
    <div
      className="rounded-xl p-5 mb-6"
      style={{ backgroundColor: "#161B22", border: "1px solid #262C36" }}
    >
      <div className="flex items-center justify-between flex-wrap gap-4">
        {nodes.map((n, i) => (
          <div key={n.label} className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center">
                <span
                  className="absolute inline-flex h-8 w-8 rounded-full opacity-40 animate-ping"
                  style={{ backgroundColor: "#3FB950", animationDuration: "2.4s" }}
                />
                <div
                  className="relative flex items-center justify-center h-8 w-8 rounded-full"
                  style={{ backgroundColor: "#3FB9501A", border: "1px solid #3FB95055" }}
                >
                  <n.Icon size={15} color="#3FB950" />
                </div>
              </div>
              <span className="text-sm font-medium" style={{ color: "#E6E8EB" }}>
                {n.label}
              </span>
            </div>
            {i < nodes.length - 1 && <ChevronRight size={16} color="#484F58" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Không thể kết nối tới Google Sheet API");
      const data = await res.json();

      // Chuẩn hóa dữ liệu trả về từ Google Sheet
      const formattedData = data.map((item, index) => ({
        id: item.id || `C-${1000 + index}`,
        name: item.name || item["Tên"] || item["Khách hàng"] || "Chưa có tên",
        email: item.email || item["Email"] || "—",
        emailStatus: item.emailStatus || item["Trạng thái Email"] || "pending",
        apptStatus: item.apptStatus || item["Trạng thái hẹn"] || "pending",
        apptTime: item.apptTime || item["Lịch hẹn"] || "—",
        lastEvent: item.lastEvent || item["Cập nhật"] || "Mới đây",
      }));

      setCustomers(formattedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [query, customers]);

  const bookedCount = customers.filter(
    (c) => (c.apptStatus || "").toLowerCase() === "booked"
  ).length;
  const sentCount = customers.filter(
    (c) => (c.emailStatus || "").toLowerCase() === "sent"
  ).length;

  return (
    <div
      className="min-h-full w-full p-6"
      style={{ backgroundColor: "#0F1419", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1
            className="text-xl font-semibold tracking-tight flex items-center gap-2"
            style={{ color: "#E6E8EB", fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Bảng điều khiển khách hàng
            <button
              onClick={fetchData}
              className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
              title="Làm mới dữ liệu"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "#8B949E" }}>
            Đồng bộ trực tiếp từ Google Sheet API
          </p>
        </div>
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 w-full sm:w-72"
          style={{ backgroundColor: "#161B22", border: "1px solid #262C36" }}
        >
          <Search size={15} color="#8B949E" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên hoặc email..."
            className="bg-transparent outline-none text-sm w-full"
            style={{ color: "#E6E8EB" }}
          />
        </div>
      </div>

      {/* Pipeline signature */}
      <PipelineStrip />

      {/* Stat cards */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <StatCard
          label="Tổng khách hàng"
          value={loading ? "..." : customers.length}
          sub="Dữ liệu thời gian thực"
          Icon={Users}
        />
        <StatCard
          label="Email đã gửi"
          value={loading ? "..." : `${sentCount}/${customers.length}`}
          sub={customers.length ? `Tỉ lệ ${Math.round((sentCount / customers.length) * 100)}%` : "0%"}
          Icon={Mail}
        />
        <StatCard
          label="Lịch hẹn đã đặt"
          value={loading ? "..." : bookedCount}
          sub="Tự động 100%"
          Icon={CalendarCheck}
        />
        <StatCard
          label="Thời gian phản hồi TB"
          value="1.4 phút"
          sub="Tự động hóa"
          Icon={TrendingUp}
        />
      </div>

      {/* Customer table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "#161B22", border: "1px solid #262C36" }}
      >
        <div className="px-5 py-4 flex justify-between items-center" style={{ borderBottom: "1px solid #262C36" }}>
          <span className="text-sm font-medium" style={{ color: "#E6E8EB" }}>
            Danh sách khách hàng ({filtered.length})
          </span>
          {loading && <span className="text-xs text-amber-400 animate-pulse">Đang tải dữ liệu...</span>}
        </div>

        {error ? (
          <div className="p-8 text-center text-red-400 text-sm">
            Lỗi kết nối: {error}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #262C36" }}>
                  {["Khách hàng", "Email", "Trạng thái Email", "Lịch hẹn", "Trạng thái hẹn", "Cập nhật"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3 font-medium text-xs uppercase tracking-wider"
                      style={{ color: "#8B949E" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="transition-colors hover:bg-gray-800/40"
                    style={{ borderBottom: "1px solid #1C222B" }}
                  >
                    <td className="px-5 py-3.5" style={{ color: "#E6E8EB" }}>
                      {c.name}
                    </td>
                    <td
                      className="px-5 py-3.5"
                      style={{
                        color: "#8B949E",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "12.5px",
                      }}
                    >
                      {c.email}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill status={c.emailStatus} />
                    </td>
                    <td className="px-5 py-3.5" style={{ color: "#8B949E" }}>
                      {c.apptTime}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill status={c.apptStatus} />
                    </td>
                    <td
                      className="px-5 py-3.5"
                      style={{ color: "#484F58", fontSize: "12.5px" }}
                    >
                      {c.lastEvent}
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm"
                      style={{ color: "#8B949E" }}
                    >
                      {query ? `Không tìm thấy khách hàng nào khớp "${query}"` : "Chưa có dữ liệu trong Google Sheet"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
