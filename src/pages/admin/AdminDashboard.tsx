import { Package, ShoppingCart, DollarSign, TrendingUp, Eye } from "lucide-react";
import { useCurrency } from "@/providers/CurrencyProvider";
import { useAdminData } from "@/providers/AdminDataProvider";

export default function AdminDashboard() {
  const { formatMoney } = useCurrency();
  const { products, articles, orders } = useAdminData();

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalUsd, 0);
  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: "Total Products", value: products.length.toString(), icon: Package, change: "Live" },
    { label: "Total Orders", value: orders.length.toString(), icon: ShoppingCart, change: "Live" },
    { label: "Revenue", valueUsd: totalRevenue, icon: DollarSign, change: "Live" },
    { label: "Total Articles", value: articles.length.toString(), icon: Eye, change: "Live" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-display font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Overview of your store performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border rounded-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                {stat.label}
              </span>
              <stat.icon size={16} className="text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold text-foreground">
              {"valueUsd" in stat ? formatMoney(stat.valueUsd) : stat.value}
            </p>
            <p className="text-xs text-deep-green mt-1 flex items-center gap-1">
              <TrendingUp size={12} /> {stat.change}
            </p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="border border-border rounded-sm">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-display text-lg font-bold">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Order</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Total</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-3 font-medium">{order.id}</td>
                  <td className="px-5 py-3">{order.customer}</td>
                  <td className="px-5 py-3 font-medium">{formatMoney(order.totalUsd)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-sm ${
                        order.status === "Delivered"
                          ? "bg-deep-green/10 text-deep-green"
                          : order.status === "Shipped"
                          ? "bg-gold/10 text-gold"
                          : "bg-secondary text-foreground"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
