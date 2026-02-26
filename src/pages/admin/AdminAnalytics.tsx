import { useAdminData } from "@/providers/AdminDataProvider";
import { useCurrency } from "@/providers/CurrencyProvider";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area 
} from "recharts";
import { 
  TrendingUp, Users, ShoppingBag, DollarSign, 
  ArrowUpRight, ArrowDownRight, Package, Calendar
} from "lucide-react";

export default function AdminAnalytics() {
  const { orders, products, articles, designGuides } = useAdminData();
  const { formatMoney } = useCurrency();

  // Calculate real metrics
  const totalRevenue = orders.reduce((sum, o) => o.status !== "Cancelled" ? sum + o.totalUsd : sum, 0);
  const totalOrders = orders.length;
  const activeProducts = products.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Mock data for charts (would ideally be derived from actual order dates)
  const revenueData = [
    { name: "Mon", total: 2400 },
    { name: "Tue", total: 1398 },
    { name: "Wed", total: 9800 },
    { name: "Thu", total: 3908 },
    { name: "Fri", total: 4800 },
    { name: "Sat", total: 3800 },
    { name: "Sun", total: 4300 },
  ];

  const categoryData = [
    { name: "Decor", value: 400 },
    { name: "Furniture", value: 300 },
    { name: "Lighting", value: 300 },
    { name: "Guides", value: 200 },
  ];

  const COLORS = ["#D4A574", "#1A1A1A", "#71717A", "#A1A1AA"];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Analytics & Reports</h2>
        <p className="text-sm text-muted-foreground">Track your business performance and customer behavior</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Revenue" 
          value={formatMoney(totalRevenue)} 
          change="+12.5%" 
          trend="up" 
          icon={DollarSign} 
        />
        <MetricCard 
          title="Total Orders" 
          value={totalOrders.toString()} 
          change="+8.2%" 
          trend="up" 
          icon={ShoppingBag} 
        />
        <MetricCard 
          title="Avg. Order Value" 
          value={formatMoney(avgOrderValue)} 
          change="-2.4%" 
          trend="down" 
          icon={TrendingUp} 
        />
        <MetricCard 
          title="Active Products" 
          value={activeProducts.toString()} 
          change="+4" 
          trend="up" 
          icon={Package} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Overview */}
        <div className="p-6 border border-border rounded-sm bg-card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-bold text-foreground">Revenue Overview</h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar size={14} />
              <span>Last 7 Days</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4A574" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4A574" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <XAxis 
                  dataKey="name" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => formatMoney(value)}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#18181b", border: "1px solid #27272a", borderRadius: "4px" }}
                  itemStyle={{ color: "#D4A574" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#D4A574" 
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category */}
        <div className="p-6 border border-border rounded-sm bg-card">
          <h3 className="font-display font-bold text-foreground mb-6">Sales by Category</h3>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#18181b", border: "1px solid #27272a", borderRadius: "4px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 ml-4">
              {categoryData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Products/Articles Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 border border-border rounded-sm bg-card">
          <h3 className="font-display font-bold text-foreground mb-4">Inventory Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Total Products</span>
              <span className="font-bold text-foreground">{products.length}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Published Articles</span>
              <span className="font-bold text-foreground">{articles.length}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Design Guides</span>
              <span className="font-bold text-foreground">{designGuides.length}</span>
            </div>
          </div>
        </div>

        <div className="p-6 border border-border rounded-sm bg-card">
          <h3 className="font-display font-bold text-foreground mb-4">Customer Engagement</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Total Customers</span>
              <span className="font-bold text-foreground">1,284</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Active Sessions</span>
              <span className="font-bold text-foreground">42</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Conversion Rate</span>
              <span className="font-bold text-foreground">3.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, change, trend, icon: Icon }: any) {
  return (
    <div className="p-6 border border-border rounded-sm bg-card">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-secondary rounded-sm">
          <Icon size={20} className="text-gold" />
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${trend === "up" ? "text-emerald-500" : "text-sale"}`}>
          {change}
          {trend === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        </div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{title}</p>
        <h4 className="text-2xl font-display font-bold text-foreground mt-1">{value}</h4>
      </div>
    </div>
  );
}
