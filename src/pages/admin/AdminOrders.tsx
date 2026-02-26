import { useState, useMemo } from "react";
import { Eye, Trash2 } from "lucide-react";
import { useCurrency } from "@/providers/CurrencyProvider";
import { useAdminData, type Order } from "@/providers/AdminDataProvider";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const statuses: Order["status"][] = ["Processing", "Shipped", "Delivered", "Cancelled"];

function statusClass(status: string) {
  if (status === "Delivered") return "bg-deep-green/10 text-deep-green";
  if (status === "Shipped") return "bg-gold/10 text-gold";
  if (status === "Cancelled") return "bg-sale/10 text-sale";
  return "bg-secondary text-foreground";
}

export default function AdminOrders() {
  const { formatMoney } = useCurrency();
  const { orders, updateOrderStatus, deleteOrder } = useAdminData();

  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useMemo(() => orders.find((o) => o.id === detailId) ?? null, [orders, detailId]);

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-display font-bold text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground">{orders.length} orders total</p>
      </div>

      {orders.length === 0 ? (
        <div className="border border-border rounded-sm p-8 text-center text-sm text-muted-foreground">
          No orders yet. Orders will appear here when customers check out.
        </div>
      ) : (
        <div className="border border-border rounded-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Order</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Items</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Total</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-3 font-medium">{order.id}</td>
                  <td className="px-5 py-3">
                    <div>
                      <p className="font-medium">{order.customer}</p>
                      <p className="text-xs text-muted-foreground">{order.email}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{order.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td className="px-5 py-3 font-medium">{formatMoney(order.totalUsd)}</td>
                  <td className="px-5 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => {
                        updateOrderStatus(order.id, e.target.value as Order["status"]);
                        toast.success(`Order ${order.id} → ${e.target.value}`);
                      }}
                      className={`text-xs font-medium rounded-sm px-2 py-1 border-0 focus:outline-none focus:ring-1 focus:ring-gold cursor-pointer ${statusClass(order.status)}`}
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{order.date}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setDetailId(order.id)}
                        className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="View order"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (!window.confirm(`Delete order ${order.id}?`)) return;
                          deleteOrder(order.id);
                          toast.success("Order deleted");
                        }}
                        className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-sale transition-colors"
                        aria-label="Delete order"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={(open) => !open && setDetailId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order {detail?.id}</DialogTitle>
            <DialogDescription>
              {detail?.customer} · {detail?.email} · {detail?.date}
            </DialogDescription>
          </DialogHeader>

          {detail && (
            <div className="space-y-4">
              <div className="border border-border rounded-sm divide-y divide-border">
                {detail.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3">
                    {item.image ? (
                      <div className="w-10 h-10 rounded-sm overflow-hidden bg-secondary shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-sm bg-secondary shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatMoney(item.price)}</p>
                    </div>
                    <span className="text-sm font-medium">{formatMoney(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-lg font-bold">{formatMoney(detail.totalUsd)}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground uppercase tracking-wide">Status</span>
                <select
                  value={detail.status}
                  onChange={(e) => {
                    updateOrderStatus(detail.id, e.target.value as Order["status"]);
                    toast.success(`Order ${detail.id} → ${e.target.value}`);
                  }}
                  className={`text-xs font-medium rounded-sm px-2 py-1 border-0 focus:outline-none focus:ring-1 focus:ring-gold cursor-pointer ${statusClass(detail.status)}`}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
