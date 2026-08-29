"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Package, ShoppingCart, Users,
  TrendingUp, TrendingDown, DollarSign, ShoppingBag,
  Plus, Edit, Trash2, Eye, Info, X, Truck, Star, Mail,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { fetchProducts, addProduct, updateProduct, deleteProduct, fetchOrders, deleteReview } from "../../lib/api"; 
import { formatPrice } from "../../lib/utils";
import { FileUploaderRegular } from "@uploadcare/react-uploader";
import { fetchSubscribers, deleteSubscriber } from "../../lib/api";
import "@uploadcare/react-uploader/core.css";

const tabs = [
  { id: "dashboard", label: "Обзор", icon: LayoutDashboard },
  { id: "products", label: "Товары", icon: Package },
  { id: "orders", label: "Заказы", icon: ShoppingCart },
  { id: "users", label: "Пользователи", icon: Users },
  { id: "reviews", label: "Отзывы", icon: Star },
  { id: "subscribers", label: "Подписчики", icon: Mail },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);

  useEffect(() => {
    const loadOrders = async () => {
      const data = await fetchOrders();
      setOrders(Array.isArray(data) ? data : []);
    };
    loadOrders();
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetch("/api/admin/users");
        const data = await res.json();
        setUsers(Array.isArray(data.users) ? data.users : []);
      } catch {
        setUsers([]);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      const result = await fetchProducts({ limit: 100 });
      setProducts(result.data);
      setLoading(false);
    };
    loadProducts();
  }, []);

  useEffect(() => {
    if (orders.length || users.length || products.length) {
      const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      setStats([
        { label: "Общая выручка", value: formatPrice(totalRevenue), icon: DollarSign, trend: "up", change: `${orders.length} заказов` },
        { label: "Всего заказов", value: orders.length, icon: ShoppingCart, trend: "up", change: `${users.length} клиентов` },
        { label: "Всего пользователей", value: users.length, icon: Users, trend: "up", change: "зарегистрировано" },
        { label: "Всего товаров", value: products.length, icon: ShoppingBag, trend: "up", change: "в магазине" },
      ]);
    }
  }, [orders, users, products]);

  const handleDeleteOrder = async (orderId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_ORDERS}/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) setOrders(orders.filter((o) => o.id !== orderId));
      else alert("Не удалось удалить заказ");
    } catch {
      alert("Ошибка при удалении заказа");
    }
  };

  const handleShipOrder = async (order) => {
    const newStatus = order.status === "shipped" ? "new" : "shipped";
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_ORDERS}/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, status: newStatus }),
      });
      if (res.ok) {
        setOrders(orders.map((o) => o.id === order.id ? { ...o, status: newStatus } : o));
        if (selectedOrder?.id === order.id) setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch {
      alert("Ошибка при обновлении статуса");
    }
  };

  const handleDeleteProduct = async (id) => {
    await deleteProduct(id);
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setUploadedImages(product.images || []);
    setShowProductModal(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setUploadedImages([]);
    setShowProductModal(true);

  }; const handleCloseModal = () => { setShowProductModal(false); setEditingProduct(null); };



  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const productData = {
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      price: parseFloat(formData.get("price")),
      weight: formData.get("weight") ? parseFloat(formData.get("weight")) : null,
      rating: parseFloat(formData.get("rating")) || 0,
      reviews: editingProduct ? editingProduct.reviews : 0,
      images: formData.get("images") ? formData.get("images").split(",").map((img) => img.trim()) : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"],
      sizes: formData.get("sizes") ? formData.get("sizes").split(",").map((s) => s.trim()) : ["S", "M", "L"],
      stock: parseInt(formData.get("stock")) || 0,
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString(),
      isNew: true,
    };
    if (editingProduct) {
      const updated = await updateProduct(editingProduct.id, productData);
      setProducts(products.map((p) => (p.id === editingProduct.id ? updated : p)));
    } else {
      const created = await addProduct(productData);
      setProducts([created, ...products]);
    }
    setShowProductModal(false);
    setEditingProduct(null);
  };


  const statusColor = (status) => {
    if (status === "shipped") return "bg-blue-500/20 text-blue-500";
    if (status === "completed") return "bg-green-500/20 text-green-500";
    return "bg-yellow-500/20 text-yellow-500";
  };

  const OrderRow = ({ order, showDate = true }) => (
    <tr key={order.id} className="hover:bg-[var(--muted)]/50">
      <td className="px-6 py-4 text-sm font-medium">#{order.id}</td>
      <td className="px-6 py-4 text-sm">{order.customer?.name}</td>
      <td className="px-6 py-4 text-sm">{order.items?.length || 0}</td>
      <td className="px-6 py-4 text-sm">{formatPrice(order.total || 0)}</td>
      <td className="px-6 py-4">
        <span className={`px-3 py-1 text-xs font-medium rounded-full ${statusColor(order.status)}`}>
          {order.status || "new"}
        </span>
      </td>
      {showDate && <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">{new Date(order.createdAt).toLocaleDateString()}</td>}
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <button onClick={() => setSelectedOrder(order)} className="p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors" title="Детали">
            <Info className="w-4 h-4" />
          </button>
          <button onClick={() => handleShipOrder(order)} className={`p-1.5 rounded-lg transition-colors ${order.status === "shipped" ? "text-blue-500 hover:bg-blue-500/10" : "hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-blue-500"}`} title="Отметить отправленным">
            <Truck className="w-4 h-4" />
          </button>
          <button onClick={() => handleDeleteOrder(order.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--muted-foreground)] hover:text-red-500 transition-colors" title="Удалить">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Админ-панель</h1>
          <p className="text-[var(--muted-foreground)]">Управление магазином</p>
        </motion.div>

        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors whitespace-nowrap ${activeTab === tab.id ? "bg-[var(--gold)] text-black" : "bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--muted)]"}`}>
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                  className="p-6 bg-[var(--card)] rounded-2xl border border-[var(--border)]">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-[var(--gold)]/10 flex items-center justify-center">
                      <stat.icon className="w-6 h-6 text-[var(--gold)]" />
                    </div>
                    <span className={`flex items-center gap-1 text-sm font-medium ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                      {stat.trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold mb-1">{stat.value}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
              <div className="p-6 border-b border-[var(--border)]">
                <h2 className="text-xl font-bold">Последние заказы</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--muted)]">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium">Заказ</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Клиент</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Товары</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Сумма</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Статус</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Дата</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {orders.slice(0, 5).map((order) => <OrderRow key={order.id} order={order} />)}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Products */}
        {activeTab === "products" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Все товары ({products.length})</h2>
              <Button onClick={handleAddProduct}><Plus className="w-4 h-4 mr-2" />Добавить товар</Button>
            </div>
            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--muted)]">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium">Товар</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Категория</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Цена</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Вес</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Остаток</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Рейтинг</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[var(--muted)]/50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <img src={product.images?.[0]} className="w-16 h-16 object-cover rounded-lg" />
                            <p className="font-medium">{product.title}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 capitalize">{product.category}</td>
                        <td className="px-6 py-4">{formatPrice(product.price)}</td>
                        <td className="px-6 py-4">{product.weight ? `${product.weight} кг` : "—"}</td>
                        <td className="px-6 py-4">{product.stock}</td>
                        <td className="px-6 py-4">{product.rating}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEditProduct(product)}><Edit className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-bold mb-6">Все заказы ({orders.length})</h2>
            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--muted)]">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium">Заказ</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Клиент</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Товары</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Сумма</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Статус</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Дата</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {orders.map((order) => <OrderRow key={order.id} order={order} />)}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-bold mb-6">Все пользователи ({users.length})</h2>
            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--muted)]">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium">Имя</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Телефон</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Адрес</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Telegram</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Регистрация</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-[var(--muted)]/50">
                        <td className="px-6 py-4 text-sm font-medium">{user.name}</td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">{user.phone || "—"}</td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">{user.email || "—"}</td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">
                          {user.address || "—"}
                          {user.addressCount > 1 && <span className="text-xs text-[var(--gold)] ml-1">+{user.addressCount - 1}</span>}
                        </td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">{user.telegram || "—"}</td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => setSelectedUser(user)} className="p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors" title="Подробнее">
                              <Info className="w-4 h-4" />
                            </button>
                            <Button variant="ghost" size="sm" onClick={async () => {
                              const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
                              if (res.ok) setUsers(users.filter((u) => u.id !== user.id));
                              else alert("Не удалось удалить пользователя");
                            }}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Reviews */}
        {activeTab === "reviews" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-bold mb-6">Все отзывы</h2>
            <div className="space-y-4">
              {products.filter(p => p.reviews_list?.length > 0).map((product) => (
                <div key={product.id} className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
                  <div className="px-6 py-4 border-b border-[var(--border)] flex items-center gap-4">
                    <img src={product.images?.[0]} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <p className="font-medium">{product.title}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">Рейтинг: {product.rating} · {product.reviews_list.length} отзывов</p>
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--border)]">
                    {product.reviews_list.map((review) => (
                      <div key={review.id} className="px-6 py-4 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-sm">{review.name}</p>
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-[var(--muted-foreground)]'}`} />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-[var(--muted-foreground)]">{review.comment}</p>
                          <p className="text-xs text-[var(--muted-foreground)] mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const updated = await deleteReview(product.id, review.id);
                            if (updated) setProducts(products.map(p => p.id === product.id ? updated : p));
                          }}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-[var(--muted-foreground)] hover:text-red-500 transition-colors flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {products.filter(p => p.reviews_list?.length > 0).length === 0 && (
                <p className="text-[var(--muted-foreground)] text-center py-12">Отзывов пока нет</p>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "subscribers" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-bold mb-6">Подписчики ({subscribers.length})</h2>
            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--muted)]">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Дата</th>
                      <th className="px-6 py-3 text-left text-sm font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {subscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-[var(--muted)]/50">
                        <td className="px-6 py-4 text-sm font-medium">{sub.email}</td>
                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)]">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={async () => {
                              const ok = await deleteSubscriber(sub.id);
                              if (ok) setSubscribers(subscribers.filter(s => s.id !== sub.id));
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--muted-foreground)] hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {subscribers.length === 0 && (
                  <div className="text-center py-12 text-[var(--muted-foreground)]">
                    Подписчиков пока нет
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Product Modal */}
        {showProductModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={handleCloseModal}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="bg-[var(--card)] rounded-2xl border border-[var(--border)] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-[var(--border)]">
                <h2 className="text-xl font-bold">{editingProduct ? "Редактировать товар" : "Новый товар"}</h2>
              </div>
              <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
                <Input name="title" label="Название товара" placeholder="Введите название" defaultValue={editingProduct?.title || ""} required />
                <div>
                  <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">Описание</label>
                  <textarea name="description" rows={4} placeholder="Введите описание товара" defaultValue={editingProduct?.description || ""}
                    className="w-full px-4 py-3 rounded-lg border bg-transparent text-[var(--foreground)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--gold)] border-[var(--border)]" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">Категория</label>
                    <select name="category" defaultValue={editingProduct?.category || "clothing"}
                      className="w-full px-4 py-3 rounded-lg border bg-transparent text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] border-[var(--border)]" required>
                      <option value="clothing">Одежда</option>
                      <option value="shoes">Обувь</option>
                      <option value="accessories">Аксессуары</option>
                    </select>
                  </div>
                  <Input name="price" type="number" label="Цена (сум)" placeholder="0" defaultValue={editingProduct?.price || ""} min="0" step="0.01" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input name="stock" type="number" label="Остаток" placeholder="0" defaultValue={editingProduct?.stock || ""} min="0" required />
                  <Input name="rating" type="number" label="Рейтинг" placeholder="0.0" defaultValue={editingProduct?.rating || ""} min="0" max="5" step="0.1" />
                </div>
                <div>
                  <Input name="weight" type="number" label="Вес (кг) — для расчёта доставки карго" placeholder="0.3" defaultValue={editingProduct?.weight || ""} min="0" step="0.01" />
                  <p className="text-xs text-[var(--muted-foreground)] mt-1">Если не указать, будет использован средний вес по умолчанию при расчёте доставки.</p>
                </div>
                <Input name="sizes" label="Размеры (через запятую)" placeholder="S, M, L, XL" defaultValue={editingProduct?.sizes?.join(", ") || ""} />
                <div>
                  <label className="block text-sm font-medium mb-2">Фотографии товара</label>
                  <FileUploaderRegular
                    pubkey={process.env.NEXT_PUBLIC_UPLOADCARE_KEY}
                    multiple={true}
                    onFileUploadSuccess={(file) => {
                      const url = file.cdnUrl;
                      setUploadedImages(prev => [...prev, url]);
                    }}
                    sourceList="local, url"
                  />
                  {uploadedImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {uploadedImages.map((url, i) => (
                        <div key={i} className="relative">
                          <img src={url} className="w-20 h-20 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => setUploadedImages(prev => prev.filter((_, j) => j !== i))}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <input type="hidden" name="images" value={uploadedImages.join(",")} />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">{editingProduct ? "Сохранить изменения" : "Добавить товар"}</Button>
                  <Button type="button" variant="outline" onClick={handleCloseModal}>Отмена</Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedOrder(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="bg-[var(--card)] rounded-2xl border border-[var(--border)] w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-[var(--border)] flex items-center justify-between">
                <h2 className="text-xl font-bold">Заказ #{selectedOrder.id}</h2>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-[var(--muted)] rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Customer info */}
                <div>
                  <p className="text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Клиент</p>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Имя:</span> <span className="font-medium">{selectedOrder.customer?.name || "—"}</span></p>
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Email:</span> <span className="font-medium">{selectedOrder.customer?.email || "—"}</span></p>
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Телефон:</span> <span className="font-medium">{selectedOrder.customer?.phone || "—"}</span></p>
                    {selectedOrder.customer?.address && (
                      <p className="text-sm"><span className="text-[var(--muted-foreground)]">Адрес:</span> <span className="font-medium">{selectedOrder.customer.address}</span></p>
                    )}
                    {selectedOrder.customer?.telegram && (
                      <p className="text-sm"><span className="text-[var(--muted-foreground)]">Telegram:</span> <span className="font-medium">{selectedOrder.customer.telegram}</span></p>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div>
                  <p className="text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Товары ({selectedOrder.items?.length || 0})</p>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-[var(--muted)] rounded-xl">
                        <img src={item.images?.[0]} alt={item.title} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">Размер: {item.size || "—"} · Кол-во: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-bold text-[var(--gold)]">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total + status */}
                <div className="border-t border-[var(--border)] pt-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Статус</span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${statusColor(selectedOrder.status)}`}>{selectedOrder.status || "new"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Дата</span>
                    <span className="text-sm">{new Date(selectedOrder.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[var(--border)]">
                    <span className="font-bold">Итого</span>
                    <span className="font-bold text-lg text-[var(--gold)]">{formatPrice(selectedOrder.total || 0)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button className="flex-1" onClick={() => { handleShipOrder(selectedOrder); }}>
                    <Truck className="w-4 h-4 mr-2" />
                    {selectedOrder.status === "shipped" ? "Отменить отправку" : "Отметить отправленным"}
                  </Button>
                  <Button variant="outline" onClick={() => { handleDeleteOrder(selectedOrder.id); setSelectedOrder(null); }}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* User detail modal */}
        {selectedUser && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedUser(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[var(--card)] rounded-2xl border border-[var(--border)] max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-[var(--border)] flex items-center justify-between">
                <h2 className="text-xl font-bold">{selectedUser.name}</h2>
                <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-[var(--muted)] rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <p className="text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Контакты</p>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Телефон:</span> <span className="font-medium">{selectedUser.phone || "—"}</span></p>
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Email:</span> <span className="font-medium">{selectedUser.email || "—"}</span></p>
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Telegram:</span> <span className="font-medium">{selectedUser.telegram || "—"}</span></p>
                    <p className="text-sm"><span className="text-[var(--muted-foreground)]">Регистрация:</span> <span className="font-medium">{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : "—"}</span></p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
                    Адреса доставки ({selectedUser.addresses?.length || 0})
                  </p>
                  {selectedUser.addresses?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedUser.addresses.map((a, i) => (
                        <div key={i} className="p-3 bg-[var(--muted)] rounded-xl">
                          <p className="text-sm font-medium flex items-center gap-2">
                            {a.label}
                            {a.isDefault && <span className="text-[10px] uppercase text-[var(--gold)] border border-[var(--gold)]/40 rounded-full px-1.5 py-0.5">основной</span>}
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)] mt-1">{a.address}</p>
                          <p className="text-[10px] text-[var(--muted-foreground)] mt-1">{a.lat?.toFixed(5)}, {a.lng?.toFixed(5)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--muted-foreground)]">Адреса не добавлены</p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

      </div>
    </div>
  );
}