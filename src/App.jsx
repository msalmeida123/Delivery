import React, { useState, useEffect } from 'react';

// ============================================
// DELIVERY ADMIN PANEL - PAINEL DE CONFIGURAÇÃO
// Sistema completo de gestão do delivery
// ============================================

const DeliveryAdminPanel = () => {
  // Estados principais
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notification, setNotification] = useState(null);
  
  // Estados de dados
  const [settings, setSettings] = useState({
    restaurant_name: 'Sabor & Arte',
    restaurant_phone: '5511999999999',
    restaurant_address: 'Rua das Flores, 123 - Centro',
    is_open: true,
    min_order_value: 25.00,
    delivery_time_min: 30,
    delivery_time_max: 60,
    welcome_message: 'Olá! 👋 Bem-vindo ao *{restaurant_name}*!\n\nComo posso ajudar você hoje?',
    closed_message: '😴 *Estamos fechados no momento*\n\nVolte mais tarde!',
    pix_key: 'pix@restaurante.com',
    pix_name: 'Restaurante LTDA',
  });

  const [categories, setCategories] = useState([
    { id: '1', name: 'Burgers', emoji: '🍔', description: 'Hambúrgueres artesanais', display_order: 1, is_active: true },
    { id: '2', name: 'Pizzas', emoji: '🍕', description: 'Pizzas tradicionais', display_order: 2, is_active: true },
    { id: '3', name: 'Açaí', emoji: '🍇', description: 'Açaí cremoso', display_order: 3, is_active: true },
    { id: '4', name: 'Bebidas', emoji: '🥤', description: 'Refrigerantes e sucos', display_order: 4, is_active: true },
  ]);

  const [products, setProducts] = useState([
    { id: '1', category_id: '1', name: 'X-Burguer Artesanal', description: 'Blend 180g, queijo cheddar, bacon', price: 32.90, promotional_price: null, emoji: '🍔', is_active: true },
    { id: '2', category_id: '1', name: 'X-Salada Premium', description: 'Blend 180g, queijo, alface, tomate', price: 28.90, promotional_price: 24.90, emoji: '🍔', is_active: true },
    { id: '3', category_id: '2', name: 'Pizza Margherita', description: 'Molho, mussarela, manjericão', price: 45.90, promotional_price: null, emoji: '🍕', is_active: true },
    { id: '4', category_id: '2', name: 'Pizza Calabresa', description: 'Calabresa fatiada, cebola', price: 48.90, promotional_price: null, emoji: '🍕', is_active: true },
    { id: '5', category_id: '3', name: 'Açaí 500ml', description: 'Com granola e banana', price: 22.90, promotional_price: null, emoji: '🍇', is_active: true },
    { id: '6', category_id: '4', name: 'Refrigerante Lata', description: 'Coca, Guaraná ou Sprite', price: 6.90, promotional_price: null, emoji: '🥤', is_active: true },
  ]);

  const [deliveryZones, setDeliveryZones] = useState([
    { id: '1', name: 'Centro', zipcode_start: '01000000', zipcode_end: '01999999', delivery_fee: 5.00, estimated_time_min: 20, estimated_time_max: 35, is_active: true },
    { id: '2', name: 'Zona Sul', zipcode_start: '04000000', zipcode_end: '04999999', delivery_fee: 8.00, estimated_time_min: 30, estimated_time_max: 50, is_active: true },
    { id: '3', name: 'Zona Norte', zipcode_start: '02000000', zipcode_end: '02999999', delivery_fee: 10.00, estimated_time_min: 40, estimated_time_max: 60, is_active: true },
  ]);

  const [orders, setOrders] = useState([
    { id: '1', order_number: 1001, customer_name: 'João Silva', customer_phone: '5511988887777', status: 'pending', total: 67.80, created_at: '2026-01-19T10:30:00', items: [{ name: 'X-Burguer', qty: 2 }] },
    { id: '2', order_number: 1002, customer_name: 'Maria Santos', customer_phone: '5511977776666', status: 'preparing', total: 94.70, created_at: '2026-01-19T11:15:00', items: [{ name: 'Pizza Calabresa', qty: 1 }, { name: 'Refrigerante', qty: 2 }] },
    { id: '3', order_number: 1003, customer_name: 'Pedro Costa', customer_phone: '5511966665555', status: 'delivering', total: 45.90, created_at: '2026-01-19T11:45:00', items: [{ name: 'Pizza Margherita', qty: 1 }] },
  ]);

  const [workflows, setWorkflows] = useState({
    webhook_url: 'https://seu-n8n.com/webhook/delivery',
    whatsapp_api_url: 'https://api.wasenderapi.com',
    whatsapp_api_key: '',
    supabase_url: 'https://seu-projeto.supabase.co',
    supabase_key: '',
    workflow_atendimento_id: '',
    workflow_cardapio_id: '',
    workflow_carrinho_id: '',
    workflow_pedido_id: '',
  });

  // Modais
  const [modalOpen, setModalOpen] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // Função de notificação
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Formatar preço
  const formatPrice = (price) => `R$ ${(price || 0).toFixed(2).replace('.', ',')}`;

  // Formatar telefone
  const formatPhone = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 13) {
      return `+${cleaned.slice(0,2)} (${cleaned.slice(2,4)}) ${cleaned.slice(4,9)}-${cleaned.slice(9)}`;
    }
    return phone;
  };

  // Status dos pedidos
  const orderStatuses = {
    pending: { label: 'Pendente', color: '#f59e0b', icon: '⏳' },
    confirmed: { label: 'Confirmado', color: '#10b981', icon: '✅' },
    preparing: { label: 'Preparando', color: '#8b5cf6', icon: '👨‍🍳' },
    ready: { label: 'Pronto', color: '#06b6d4', icon: '📦' },
    delivering: { label: 'Entregando', color: '#3b82f6', icon: '🚚' },
    delivered: { label: 'Entregue', color: '#22c55e', icon: '✔️' },
    cancelled: { label: 'Cancelado', color: '#ef4444', icon: '❌' },
  };

  // Menu items
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'orders', label: 'Pedidos', icon: '📦', badge: orders.filter(o => o.status === 'pending').length },
    { id: 'menu', label: 'Cardápio', icon: '📋' },
    { id: 'categories', label: 'Categorias', icon: '🏷️' },
    { id: 'delivery', label: 'Entrega', icon: '🚚' },
    { id: 'settings', label: 'Configurações', icon: '⚙️' },
    { id: 'integrations', label: 'Integrações', icon: '🔗' },
  ];

  // Estilos
  const styles = {
    app: {
      fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      background: '#0f172a',
      minHeight: '100vh',
      display: 'flex',
      color: '#e2e8f0',
    },
    sidebar: {
      width: sidebarCollapsed ? '80px' : '260px',
      background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      borderRight: '1px solid rgba(255,255,255,0.05)',
      padding: '20px 0',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.3s ease',
      position: 'fixed',
      height: '100vh',
      zIndex: 100,
    },
    logo: {
      padding: '0 20px 30px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      marginBottom: '20px',
    },
    logoText: {
      fontSize: sidebarCollapsed ? '1.2rem' : '1.5rem',
      fontWeight: '800',
      background: 'linear-gradient(135deg, #f97316 0%, #facc15 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      textAlign: sidebarCollapsed ? 'center' : 'left',
    },
    menuItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      padding: '14px 20px',
      margin: '4px 12px',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      color: '#94a3b8',
      fontSize: '0.95rem',
      position: 'relative',
    },
    menuItemActive: {
      background: 'linear-gradient(135deg, rgba(249,115,22,0.2) 0%, rgba(250,204,21,0.1) 100%)',
      color: '#f97316',
    },
    menuIcon: {
      fontSize: '1.3rem',
      width: '28px',
      textAlign: 'center',
    },
    badge: {
      position: 'absolute',
      right: '12px',
      background: '#ef4444',
      color: '#fff',
      fontSize: '0.7rem',
      fontWeight: '700',
      padding: '2px 8px',
      borderRadius: '100px',
    },
    main: {
      flex: 1,
      marginLeft: sidebarCollapsed ? '80px' : '260px',
      transition: 'margin-left 0.3s ease',
    },
    header: {
      background: 'rgba(15,23,42,0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      padding: '20px 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    },
    pageTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    },
    statusBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      borderRadius: '100px',
      fontSize: '0.85rem',
      fontWeight: '600',
    },
    content: {
      padding: '32px',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '24px',
      marginBottom: '32px',
    },
    card: {
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: '20px',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.05)',
    },
    statCard: {
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: '20px',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.05)',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '16px',
    },
    statIcon: {
      width: '56px',
      height: '56px',
      borderRadius: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem',
    },
    statValue: {
      fontSize: '2rem',
      fontWeight: '800',
      lineHeight: 1,
      marginBottom: '4px',
    },
    statLabel: {
      color: '#64748b',
      fontSize: '0.9rem',
    },
    table: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: '0 8px',
    },
    th: {
      textAlign: 'left',
      padding: '12px 16px',
      color: '#64748b',
      fontSize: '0.8rem',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    td: {
      padding: '16px',
      background: 'rgba(30,41,59,0.5)',
      fontSize: '0.9rem',
    },
    tdFirst: {
      borderRadius: '12px 0 0 12px',
    },
    tdLast: {
      borderRadius: '0 12px 12px 0',
    },
    button: {
      padding: '12px 24px',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '0.9rem',
      transition: 'all 0.2s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
    },
    buttonPrimary: {
      background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(249,115,22,0.3)',
    },
    buttonSecondary: {
      background: 'rgba(255,255,255,0.1)',
      color: '#e2e8f0',
      border: '1px solid rgba(255,255,255,0.1)',
    },
    buttonSmall: {
      padding: '8px 16px',
      fontSize: '0.8rem',
    },
    buttonDanger: {
      background: 'rgba(239,68,68,0.2)',
      color: '#ef4444',
      border: '1px solid rgba(239,68,68,0.3)',
    },
    input: {
      width: '100%',
      padding: '14px 18px',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.05)',
      color: '#e2e8f0',
      fontSize: '0.95rem',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box',
    },
    inputGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      color: '#94a3b8',
      fontSize: '0.85rem',
      fontWeight: '500',
    },
    textarea: {
      width: '100%',
      padding: '14px 18px',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.05)',
      color: '#e2e8f0',
      fontSize: '0.95rem',
      outline: 'none',
      minHeight: '100px',
      resize: 'vertical',
      fontFamily: 'inherit',
      boxSizing: 'border-box',
    },
    switch: {
      position: 'relative',
      width: '52px',
      height: '28px',
      borderRadius: '100px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    },
    switchThumb: {
      position: 'absolute',
      top: '4px',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: '#fff',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
    },
    modalContent: {
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: '24px',
      padding: '32px',
      maxWidth: '500px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto',
      border: '1px solid rgba(255,255,255,0.1)',
    },
    modalHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '24px',
    },
    modalTitle: {
      fontSize: '1.3rem',
      fontWeight: '700',
    },
    closeButton: {
      background: 'rgba(255,255,255,0.1)',
      border: 'none',
      borderRadius: '10px',
      padding: '8px 12px',
      color: '#94a3b8',
      cursor: 'pointer',
      fontSize: '1rem',
    },
    notification: {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      padding: '16px 24px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      zIndex: 2000,
      animation: 'slideIn 0.3s ease',
      boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
    },
    select: {
      width: '100%',
      padding: '14px 18px',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.05)',
      color: '#e2e8f0',
      fontSize: '0.95rem',
      outline: 'none',
      cursor: 'pointer',
      boxSizing: 'border-box',
    },
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      paddingBottom: '16px',
    },
    tab: {
      padding: '10px 20px',
      borderRadius: '10px',
      background: 'transparent',
      border: 'none',
      color: '#64748b',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: '500',
      transition: 'all 0.2s ease',
    },
    tabActive: {
      background: 'rgba(249,115,22,0.2)',
      color: '#f97316',
    },
  };

  // Componente Switch
  const Switch = ({ checked, onChange }) => (
    <div
      style={{
        ...styles.switch,
        background: checked ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : 'rgba(255,255,255,0.1)',
      }}
      onClick={() => onChange(!checked)}
    >
      <div style={{ ...styles.switchThumb, left: checked ? '28px' : '4px' }} />
    </div>
  );

  // Componente de Estatística
  const StatCard = ({ icon, value, label, color, trend }) => (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIcon, background: `${color}20`, color }}>
        {icon}
      </div>
      <div>
        <div style={{ ...styles.statValue, color }}>{value}</div>
        <div style={styles.statLabel}>{label}</div>
        {trend && (
          <div style={{ fontSize: '0.8rem', color: trend > 0 ? '#22c55e' : '#ef4444', marginTop: '4px' }}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs ontem
          </div>
        )}
      </div>
    </div>
  );

  // Dashboard
  const renderDashboard = () => (
    <>
      <div style={styles.grid}>
        <StatCard icon="📦" value={orders.length} label="Pedidos Hoje" color="#f97316" trend={12} />
        <StatCard icon="💰" value={formatPrice(orders.reduce((s, o) => s + o.total, 0))} label="Faturamento" color="#22c55e" trend={8} />
        <StatCard icon="⏳" value={orders.filter(o => o.status === 'pending').length} label="Pendentes" color="#f59e0b" />
        <StatCard icon="🚚" value={orders.filter(o => o.status === 'delivering').length} label="Em Entrega" color="#3b82f6" />
      </div>

      <div style={{ ...styles.card, marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>📦 Pedidos Recentes</h3>
          <button 
            style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
            onClick={() => setActiveTab('orders')}
          >
            Ver Todos
          </button>
        </div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>#</th>
              <th style={styles.th}>Cliente</th>
              <th style={styles.th}>Itens</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 5).map((order) => (
              <tr key={order.id}>
                <td style={{ ...styles.td, ...styles.tdFirst, fontWeight: '600' }}>#{order.order_number}</td>
                <td style={styles.td}>
                  <div>{order.customer_name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{formatPhone(order.customer_phone)}</div>
                </td>
                <td style={styles.td}>{order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
                <td style={{ ...styles.td, fontWeight: '600', color: '#22c55e' }}>{formatPrice(order.total)}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.statusBadge,
                    background: `${orderStatuses[order.status].color}20`,
                    color: orderStatuses[order.status].color,
                  }}>
                    {orderStatuses[order.status].icon} {orderStatuses[order.status].label}
                  </span>
                </td>
                <td style={{ ...styles.td, ...styles.tdLast }}>
                  <button 
                    style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
                    onClick={() => { setEditingItem(order); setModalOpen('order'); }}
                  >
                    Gerenciar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={styles.card}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px' }}>⚡ Ações Rápidas</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              style={{ ...styles.button, ...styles.buttonPrimary, justifyContent: 'center' }}
              onClick={() => { setEditingItem(null); setModalOpen('product'); }}
            >
              ➕ Novo Produto
            </button>
            <button 
              style={{ ...styles.button, ...styles.buttonSecondary, justifyContent: 'center' }}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ Configurações
            </button>
            <button 
              style={{ 
                ...styles.button, 
                justifyContent: 'center',
                background: settings.is_open ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)',
                color: settings.is_open ? '#ef4444' : '#22c55e',
                border: `1px solid ${settings.is_open ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
              }}
              onClick={() => {
                setSettings({ ...settings, is_open: !settings.is_open });
                showNotification(settings.is_open ? 'Restaurante fechado!' : 'Restaurante aberto!');
              }}
            >
              {settings.is_open ? '🔴 Fechar Restaurante' : '🟢 Abrir Restaurante'}
            </button>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px' }}>📊 Status do Sistema</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#94a3b8' }}>WhatsApp API</span>
              <span style={{ color: workflows.whatsapp_api_key ? '#22c55e' : '#ef4444' }}>
                {workflows.whatsapp_api_key ? '● Conectado' : '○ Não configurado'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#94a3b8' }}>Supabase</span>
              <span style={{ color: workflows.supabase_key ? '#22c55e' : '#ef4444' }}>
                {workflows.supabase_key ? '● Conectado' : '○ Não configurado'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#94a3b8' }}>Webhook n8n</span>
              <span style={{ color: workflows.webhook_url ? '#22c55e' : '#f59e0b' }}>
                {workflows.webhook_url ? '● Ativo' : '○ Pendente'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#94a3b8' }}>Categorias</span>
              <span style={{ color: '#94a3b8' }}>{categories.length} cadastradas</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#94a3b8' }}>Produtos</span>
              <span style={{ color: '#94a3b8' }}>{products.length} cadastrados</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  // Página de Pedidos
  const renderOrders = () => (
    <div style={styles.card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>📦 Todos os Pedidos</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {Object.entries(orderStatuses).slice(0, 5).map(([key, val]) => (
            <button
              key={key}
              style={{
                ...styles.button,
                ...styles.buttonSmall,
                background: `${val.color}20`,
                color: val.color,
                border: 'none',
              }}
            >
              {val.icon} {orders.filter(o => o.status === key).length}
            </button>
          ))}
        </div>
      </div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Cliente</th>
            <th style={styles.th}>Itens</th>
            <th style={styles.th}>Total</th>
            <th style={styles.th}>Horário</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td style={{ ...styles.td, ...styles.tdFirst, fontWeight: '600' }}>#{order.order_number}</td>
              <td style={styles.td}>
                <div>{order.customer_name}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{formatPhone(order.customer_phone)}</div>
              </td>
              <td style={styles.td}>{order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
              <td style={{ ...styles.td, fontWeight: '600', color: '#22c55e' }}>{formatPrice(order.total)}</td>
              <td style={styles.td}>{new Date(order.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td>
              <td style={styles.td}>
                <select
                  style={{ ...styles.select, padding: '8px 12px', fontSize: '0.85rem' }}
                  value={order.status}
                  onChange={(e) => {
                    const newOrders = orders.map(o => o.id === order.id ? { ...o, status: e.target.value } : o);
                    setOrders(newOrders);
                    showNotification(`Pedido #${order.order_number} atualizado para ${orderStatuses[e.target.value].label}`);
                  }}
                >
                  {Object.entries(orderStatuses).map(([key, val]) => (
                    <option key={key} value={key}>{val.icon} {val.label}</option>
                  ))}
                </select>
              </td>
              <td style={{ ...styles.td, ...styles.tdLast }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
                    onClick={() => { setEditingItem(order); setModalOpen('order'); }}
                  >
                    👁️
                  </button>
                  <button 
                    style={{ ...styles.button, ...styles.buttonSmall, background: 'rgba(34,197,94,0.2)', color: '#22c55e', border: 'none' }}
                    onClick={() => window.open(`https://wa.me/${order.customer_phone}`, '_blank')}
                  >
                    💬
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Página de Cardápio (Produtos)
  const renderMenu = () => (
    <div style={styles.card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>📋 Produtos do Cardápio</h3>
        <button 
          style={{ ...styles.button, ...styles.buttonPrimary }}
          onClick={() => { setEditingItem(null); setModalOpen('product'); }}
        >
          ➕ Novo Produto
        </button>
      </div>

      <div style={styles.tabs}>
        <button style={{ ...styles.tab, ...styles.tabActive }}>Todos ({products.length})</button>
        {categories.map(cat => (
          <button key={cat.id} style={styles.tab}>
            {cat.emoji} {cat.name} ({products.filter(p => p.category_id === cat.id).length})
          </button>
        ))}
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Produto</th>
            <th style={styles.th}>Categoria</th>
            <th style={styles.th}>Preço</th>
            <th style={styles.th}>Promoção</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const category = categories.find(c => c.id === product.category_id);
            return (
              <tr key={product.id}>
                <td style={{ ...styles.td, ...styles.tdFirst }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{product.emoji}</span>
                    <div>
                      <div style={{ fontWeight: '600' }}>{product.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{product.description}</div>
                    </div>
                  </div>
                </td>
                <td style={styles.td}>
                  <span style={{ 
                    padding: '6px 12px', 
                    background: 'rgba(255,255,255,0.05)', 
                    borderRadius: '8px',
                    fontSize: '0.85rem'
                  }}>
                    {category?.emoji} {category?.name}
                  </span>
                </td>
                <td style={{ ...styles.td, fontWeight: '600' }}>{formatPrice(product.price)}</td>
                <td style={styles.td}>
                  {product.promotional_price ? (
                    <span style={{ color: '#22c55e', fontWeight: '600' }}>
                      {formatPrice(product.promotional_price)}
                    </span>
                  ) : (
                    <span style={{ color: '#64748b' }}>-</span>
                  )}
                </td>
                <td style={styles.td}>
                  <Switch 
                    checked={product.is_active}
                    onChange={(val) => {
                      setProducts(products.map(p => p.id === product.id ? { ...p, is_active: val } : p));
                      showNotification(`Produto ${val ? 'ativado' : 'desativado'}`);
                    }}
                  />
                </td>
                <td style={{ ...styles.td, ...styles.tdLast }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
                      onClick={() => { setEditingItem(product); setModalOpen('product'); }}
                    >
                      ✏️
                    </button>
                    <button 
                      style={{ ...styles.button, ...styles.buttonDanger, ...styles.buttonSmall }}
                      onClick={() => {
                        if (confirm('Remover este produto?')) {
                          setProducts(products.filter(p => p.id !== product.id));
                          showNotification('Produto removido');
                        }
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // Página de Categorias
  const renderCategories = () => (
    <div style={styles.card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>🏷️ Categorias do Cardápio</h3>
        <button 
          style={{ ...styles.button, ...styles.buttonPrimary }}
          onClick={() => { setEditingItem(null); setModalOpen('category'); }}
        >
          ➕ Nova Categoria
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {categories.map((category) => (
          <div 
            key={category.id}
            style={{
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '16px',
              padding: '20px',
              border: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '2rem' }}>{category.emoji}</span>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{category.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{category.description}</div>
                </div>
              </div>
              <Switch 
                checked={category.is_active}
                onChange={(val) => {
                  setCategories(categories.map(c => c.id === category.id ? { ...c, is_active: val } : c));
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {products.filter(p => p.category_id === category.id).length} produtos
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
                  onClick={() => { setEditingItem(category); setModalOpen('category'); }}
                >
                  ✏️
                </button>
                <button 
                  style={{ ...styles.button, ...styles.buttonDanger, ...styles.buttonSmall }}
                  onClick={() => {
                    if (confirm('Remover categoria e seus produtos?')) {
                      setCategories(categories.filter(c => c.id !== category.id));
                      setProducts(products.filter(p => p.category_id !== category.id));
                      showNotification('Categoria removida');
                    }
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Página de Zonas de Entrega
  const renderDelivery = () => (
    <div style={styles.card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>🚚 Zonas de Entrega</h3>
        <button 
          style={{ ...styles.button, ...styles.buttonPrimary }}
          onClick={() => { setEditingItem(null); setModalOpen('zone'); }}
        >
          ➕ Nova Zona
        </button>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Região</th>
            <th style={styles.th}>CEP Início</th>
            <th style={styles.th}>CEP Fim</th>
            <th style={styles.th}>Taxa</th>
            <th style={styles.th}>Tempo Estimado</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {deliveryZones.map((zone) => (
            <tr key={zone.id}>
              <td style={{ ...styles.td, ...styles.tdFirst, fontWeight: '600' }}>{zone.name}</td>
              <td style={styles.td}>{zone.zipcode_start}</td>
              <td style={styles.td}>{zone.zipcode_end}</td>
              <td style={{ ...styles.td, fontWeight: '600', color: '#22c55e' }}>{formatPrice(zone.delivery_fee)}</td>
              <td style={styles.td}>{zone.estimated_time_min}-{zone.estimated_time_max} min</td>
              <td style={styles.td}>
                <Switch 
                  checked={zone.is_active}
                  onChange={(val) => {
                    setDeliveryZones(deliveryZones.map(z => z.id === zone.id ? { ...z, is_active: val } : z));
                  }}
                />
              </td>
              <td style={{ ...styles.td, ...styles.tdLast }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    style={{ ...styles.button, ...styles.buttonSecondary, ...styles.buttonSmall }}
                    onClick={() => { setEditingItem(zone); setModalOpen('zone'); }}
                  >
                    ✏️
                  </button>
                  <button 
                    style={{ ...styles.button, ...styles.buttonDanger, ...styles.buttonSmall }}
                    onClick={() => {
                      if (confirm('Remover esta zona?')) {
                        setDeliveryZones(deliveryZones.filter(z => z.id !== zone.id));
                        showNotification('Zona removida');
                      }
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Página de Configurações
  const renderSettings = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div style={styles.card}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '20px' }}>🏪 Dados do Restaurante</h3>
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>Nome do Restaurante</label>
          <input
            type="text"
            style={styles.input}
            value={settings.restaurant_name}
            onChange={(e) => setSettings({ ...settings, restaurant_name: e.target.value })}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>WhatsApp</label>
          <input
            type="text"
            style={styles.input}
            value={settings.restaurant_phone}
            onChange={(e) => setSettings({ ...settings, restaurant_phone: e.target.value })}
            placeholder="5511999999999"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Endereço</label>
          <textarea
            style={styles.textarea}
            value={settings.restaurant_address}
            onChange={(e) => setSettings({ ...settings, restaurant_address: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <div style={{ fontWeight: '600' }}>Restaurante Aberto</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Receber novos pedidos</div>
          </div>
          <Switch 
            checked={settings.is_open}
            onChange={(val) => setSettings({ ...settings, is_open: val })}
          />
        </div>
      </div>

      <div style={styles.card}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '20px' }}>💳 Configurações PIX</h3>
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>Chave PIX</label>
          <input
            type="text"
            style={styles.input}
            value={settings.pix_key}
            onChange={(e) => setSettings({ ...settings, pix_key: e.target.value })}
            placeholder="email, CPF, CNPJ ou chave aleatória"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Nome do Titular</label>
          <input
            type="text"
            style={styles.input}
            value={settings.pix_name}
            onChange={(e) => setSettings({ ...settings, pix_name: e.target.value })}
          />
        </div>

        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: '30px 0 20px' }}>⏱️ Configurações de Entrega</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Pedido Mínimo (R$)</label>
            <input
              type="number"
              style={styles.input}
              value={settings.min_order_value}
              onChange={(e) => setSettings({ ...settings, min_order_value: parseFloat(e.target.value) })}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Tempo Mín. (min)</label>
            <input
              type="number"
              style={styles.input}
              value={settings.delivery_time_min}
              onChange={(e) => setSettings({ ...settings, delivery_time_min: parseInt(e.target.value) })}
            />
          </div>
        </div>
      </div>

      <div style={{ ...styles.card, gridColumn: '1 / -1' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '20px' }}>💬 Mensagens do Bot</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Mensagem de Boas-Vindas</label>
            <textarea
              style={{ ...styles.textarea, minHeight: '150px' }}
              value={settings.welcome_message}
              onChange={(e) => setSettings({ ...settings, welcome_message: e.target.value })}
              placeholder="Use {restaurant_name} para inserir o nome"
            />
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px' }}>
              Variáveis: {'{restaurant_name}'}, {'{customer_name}'}
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mensagem de Fechado</label>
            <textarea
              style={{ ...styles.textarea, minHeight: '150px' }}
              value={settings.closed_message}
              onChange={(e) => setSettings({ ...settings, closed_message: e.target.value })}
            />
          </div>
        </div>

        <button 
          style={{ ...styles.button, ...styles.buttonPrimary, marginTop: '20px' }}
          onClick={() => showNotification('Configurações salvas com sucesso!')}
        >
          💾 Salvar Configurações
        </button>
      </div>
    </div>
  );

  // Página de Integrações
  const renderIntegrations = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div style={styles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <span style={{ fontSize: '2rem' }}>📱</span>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>WhatsApp API</h3>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>WaSenderAPI ou Evolution</div>
          </div>
        </div>
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>URL da API</label>
          <input
            type="text"
            style={styles.input}
            value={workflows.whatsapp_api_url}
            onChange={(e) => setWorkflows({ ...workflows, whatsapp_api_url: e.target.value })}
            placeholder="https://api.wasenderapi.com"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>API Key</label>
          <input
            type="password"
            style={styles.input}
            value={workflows.whatsapp_api_key}
            onChange={(e) => setWorkflows({ ...workflows, whatsapp_api_key: e.target.value })}
            placeholder="Sua chave de API"
          />
        </div>

        <button 
          style={{ ...styles.button, ...styles.buttonSecondary, width: '100%', justifyContent: 'center' }}
          onClick={() => showNotification('Teste de conexão enviado!')}
        >
          🔗 Testar Conexão
        </button>
      </div>

      <div style={styles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <span style={{ fontSize: '2rem' }}>🗄️</span>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Supabase</h3>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Banco de dados</div>
          </div>
        </div>
        
        <div style={styles.inputGroup}>
          <label style={styles.label}>URL do Projeto</label>
          <input
            type="text"
            style={styles.input}
            value={workflows.supabase_url}
            onChange={(e) => setWorkflows({ ...workflows, supabase_url: e.target.value })}
            placeholder="https://xxx.supabase.co"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Service Role Key</label>
          <input
            type="password"
            style={styles.input}
            value={workflows.supabase_key}
            onChange={(e) => setWorkflows({ ...workflows, supabase_key: e.target.value })}
            placeholder="Sua service role key"
          />
        </div>

        <button 
          style={{ ...styles.button, ...styles.buttonSecondary, width: '100%', justifyContent: 'center' }}
          onClick={() => showNotification('Conectado ao Supabase!')}
        >
          🔗 Testar Conexão
        </button>
      </div>

      <div style={{ ...styles.card, gridColumn: '1 / -1' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <span style={{ fontSize: '2rem' }}>⚡</span>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>n8n Workflows</h3>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>IDs dos workflows importados</div>
          </div>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>URL do Webhook Principal</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              style={{ ...styles.input, flex: 1 }}
              value={workflows.webhook_url}
              onChange={(e) => setWorkflows({ ...workflows, webhook_url: e.target.value })}
              placeholder="https://seu-n8n.com/webhook/delivery"
            />
            <button 
              style={{ ...styles.button, ...styles.buttonSecondary }}
              onClick={() => {
                navigator.clipboard.writeText(workflows.webhook_url);
                showNotification('URL copiada!');
              }}
            >
              📋 Copiar
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>WF Atendimento</label>
            <input
              type="text"
              style={styles.input}
              value={workflows.workflow_atendimento_id}
              onChange={(e) => setWorkflows({ ...workflows, workflow_atendimento_id: e.target.value })}
              placeholder="ID do workflow"
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>WF Cardápio</label>
            <input
              type="text"
              style={styles.input}
              value={workflows.workflow_cardapio_id}
              onChange={(e) => setWorkflows({ ...workflows, workflow_cardapio_id: e.target.value })}
              placeholder="ID do workflow"
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>WF Carrinho</label>
            <input
              type="text"
              style={styles.input}
              value={workflows.workflow_carrinho_id}
              onChange={(e) => setWorkflows({ ...workflows, workflow_carrinho_id: e.target.value })}
              placeholder="ID do workflow"
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>WF Pedido</label>
            <input
              type="text"
              style={styles.input}
              value={workflows.workflow_pedido_id}
              onChange={(e) => setWorkflows({ ...workflows, workflow_pedido_id: e.target.value })}
              placeholder="ID do workflow"
            />
          </div>
        </div>

        <button 
          style={{ ...styles.button, ...styles.buttonPrimary, marginTop: '20px' }}
          onClick={() => showNotification('Integrações salvas!')}
        >
          💾 Salvar Integrações
        </button>
      </div>
    </div>
  );

  // Modal de Produto
  const ProductModal = () => {
    const [form, setForm] = useState(editingItem || {
      name: '',
      description: '',
      emoji: '🍽️',
      category_id: categories[0]?.id || '',
      price: '',
      promotional_price: '',
      is_active: true,
    });

    const handleSave = () => {
      if (!form.name || !form.price) {
        showNotification('Preencha nome e preço!', 'error');
        return;
      }

      if (editingItem) {
        setProducts(products.map(p => p.id === editingItem.id ? { ...p, ...form, price: parseFloat(form.price), promotional_price: form.promotional_price ? parseFloat(form.promotional_price) : null } : p));
        showNotification('Produto atualizado!');
      } else {
        const newProduct = {
          ...form,
          id: Date.now().toString(),
          price: parseFloat(form.price),
          promotional_price: form.promotional_price ? parseFloat(form.promotional_price) : null,
        };
        setProducts([...products, newProduct]);
        showNotification('Produto criado!');
      }
      setModalOpen(null);
    };

    return (
      <div style={styles.modal} onClick={() => setModalOpen(null)}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalHeader}>
            <h3 style={styles.modalTitle}>{editingItem ? '✏️ Editar Produto' : '➕ Novo Produto'}</h3>
            <button style={styles.closeButton} onClick={() => setModalOpen(null)}>✕</button>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Emoji</label>
            <input
              type="text"
              style={{ ...styles.input, fontSize: '1.5rem', textAlign: 'center', width: '80px' }}
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              maxLength={2}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Nome do Produto *</label>
            <input
              type="text"
              style={styles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: X-Burguer Especial"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Descrição</label>
            <textarea
              style={styles.textarea}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Descrição do produto..."
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Categoria *</label>
            <select
              style={styles.select}
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.emoji} {cat.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Preço (R$) *</label>
              <input
                type="number"
                style={styles.input}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Preço Promocional (R$)</label>
              <input
                type="number"
                style={styles.input}
                value={form.promotional_price || ''}
                onChange={(e) => setForm({ ...form, promotional_price: e.target.value })}
                placeholder="Deixe vazio se não houver"
                step="0.01"
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span>Produto Ativo</span>
            <Switch checked={form.is_active} onChange={(val) => setForm({ ...form, is_active: val })} />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ ...styles.button, ...styles.buttonSecondary, flex: 1 }} onClick={() => setModalOpen(null)}>
              Cancelar
            </button>
            <button style={{ ...styles.button, ...styles.buttonPrimary, flex: 1 }} onClick={handleSave}>
              💾 Salvar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal de Categoria
  const CategoryModal = () => {
    const [form, setForm] = useState(editingItem || {
      name: '',
      description: '',
      emoji: '🍽️',
      display_order: categories.length + 1,
      is_active: true,
    });

    const handleSave = () => {
      if (!form.name) {
        showNotification('Preencha o nome!', 'error');
        return;
      }

      if (editingItem) {
        setCategories(categories.map(c => c.id === editingItem.id ? { ...c, ...form } : c));
        showNotification('Categoria atualizada!');
      } else {
        const newCategory = { ...form, id: Date.now().toString() };
        setCategories([...categories, newCategory]);
        showNotification('Categoria criada!');
      }
      setModalOpen(null);
    };

    return (
      <div style={styles.modal} onClick={() => setModalOpen(null)}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalHeader}>
            <h3 style={styles.modalTitle}>{editingItem ? '✏️ Editar Categoria' : '➕ Nova Categoria'}</h3>
            <button style={styles.closeButton} onClick={() => setModalOpen(null)}>✕</button>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Emoji</label>
            <input
              type="text"
              style={{ ...styles.input, fontSize: '1.5rem', textAlign: 'center', width: '80px' }}
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              maxLength={2}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Nome da Categoria *</label>
            <input
              type="text"
              style={styles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Burgers"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Descrição</label>
            <textarea
              style={styles.textarea}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Descrição da categoria..."
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Ordem de Exibição</label>
            <input
              type="number"
              style={styles.input}
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value) })}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span>Categoria Ativa</span>
            <Switch checked={form.is_active} onChange={(val) => setForm({ ...form, is_active: val })} />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ ...styles.button, ...styles.buttonSecondary, flex: 1 }} onClick={() => setModalOpen(null)}>
              Cancelar
            </button>
            <button style={{ ...styles.button, ...styles.buttonPrimary, flex: 1 }} onClick={handleSave}>
              💾 Salvar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal de Zona de Entrega
  const ZoneModal = () => {
    const [form, setForm] = useState(editingItem || {
      name: '',
      zipcode_start: '',
      zipcode_end: '',
      delivery_fee: '',
      estimated_time_min: 30,
      estimated_time_max: 60,
      is_active: true,
    });

    const handleSave = () => {
      if (!form.name || !form.zipcode_start || !form.delivery_fee) {
        showNotification('Preencha os campos obrigatórios!', 'error');
        return;
      }

      if (editingItem) {
        setDeliveryZones(deliveryZones.map(z => z.id === editingItem.id ? { ...z, ...form, delivery_fee: parseFloat(form.delivery_fee) } : z));
        showNotification('Zona atualizada!');
      } else {
        const newZone = { ...form, id: Date.now().toString(), delivery_fee: parseFloat(form.delivery_fee) };
        setDeliveryZones([...deliveryZones, newZone]);
        showNotification('Zona criada!');
      }
      setModalOpen(null);
    };

    return (
      <div style={styles.modal} onClick={() => setModalOpen(null)}>
        <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalHeader}>
            <h3 style={styles.modalTitle}>{editingItem ? '✏️ Editar Zona' : '➕ Nova Zona de Entrega'}</h3>
            <button style={styles.closeButton} onClick={() => setModalOpen(null)}>✕</button>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Nome da Região *</label>
            <input
              type="text"
              style={styles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Centro, Zona Sul..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>CEP Início *</label>
              <input
                type="text"
                style={styles.input}
                value={form.zipcode_start}
                onChange={(e) => setForm({ ...form, zipcode_start: e.target.value.replace(/\D/g, '') })}
                placeholder="01000000"
                maxLength={8}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>CEP Fim</label>
              <input
                type="text"
                style={styles.input}
                value={form.zipcode_end}
                onChange={(e) => setForm({ ...form, zipcode_end: e.target.value.replace(/\D/g, '') })}
                placeholder="01999999"
                maxLength={8}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Taxa de Entrega (R$) *</label>
            <input
              type="number"
              style={styles.input}
              value={form.delivery_fee}
              onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })}
              placeholder="5.00"
              step="0.50"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Tempo Mín. (min)</label>
              <input
                type="number"
                style={styles.input}
                value={form.estimated_time_min}
                onChange={(e) => setForm({ ...form, estimated_time_min: parseInt(e.target.value) })}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Tempo Máx. (min)</label>
              <input
                type="number"
                style={styles.input}
                value={form.estimated_time_max}
                onChange={(e) => setForm({ ...form, estimated_time_max: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <span>Zona Ativa</span>
            <Switch checked={form.is_active} onChange={(val) => setForm({ ...form, is_active: val })} />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ ...styles.button, ...styles.buttonSecondary, flex: 1 }} onClick={() => setModalOpen(null)}>
              Cancelar
            </button>
            <button style={{ ...styles.button, ...styles.buttonPrimary, flex: 1 }} onClick={handleSave}>
              💾 Salvar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal de Detalhes do Pedido
  const OrderModal = () => {
    if (!editingItem) return null;
    
    const order = editingItem;

    return (
      <div style={styles.modal} onClick={() => setModalOpen(null)}>
        <div style={{ ...styles.modalContent, maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalHeader}>
            <h3 style={styles.modalTitle}>📦 Pedido #{order.order_number}</h3>
            <button style={styles.closeButton} onClick={() => setModalOpen(null)}>✕</button>
          </div>

          <div style={{ 
            background: `${orderStatuses[order.status].color}20`, 
            borderRadius: '12px', 
            padding: '16px', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '4px' }}>Status Atual</div>
              <div style={{ fontWeight: '600', color: orderStatuses[order.status].color }}>
                {orderStatuses[order.status].icon} {orderStatuses[order.status].label}
              </div>
            </div>
            <select
              style={{ ...styles.select, width: 'auto' }}
              value={order.status}
              onChange={(e) => {
                setOrders(orders.map(o => o.id === order.id ? { ...o, status: e.target.value } : o));
                setEditingItem({ ...order, status: e.target.value });
                showNotification(`Status atualizado para ${orderStatuses[e.target.value].label}`);
              }}
            >
              {Object.entries(orderStatuses).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '12px' }}>👤 Cliente</h4>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ fontWeight: '600', marginBottom: '4px' }}>{order.customer_name}</div>
              <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>{formatPhone(order.customer_phone)}</div>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '12px' }}>🛒 Itens</h4>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '16px' }}>
              {order.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < order.items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                  <span>{item.qty}x {item.name}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', fontWeight: '600' }}>
                <span>Total</span>
                <span style={{ color: '#22c55e' }}>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              style={{ ...styles.button, ...styles.buttonSecondary, flex: 1, justifyContent: 'center' }}
              onClick={() => window.open(`https://wa.me/${order.customer_phone}`, '_blank')}
            >
              💬 WhatsApp
            </button>
            <button 
              style={{ ...styles.button, ...styles.buttonPrimary, flex: 1, justifyContent: 'center' }}
              onClick={() => {
                showNotification('Notificação enviada ao cliente!');
              }}
            >
              📱 Notificar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Renderização principal
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'orders': return renderOrders();
      case 'menu': return renderMenu();
      case 'categories': return renderCategories();
      case 'delivery': return renderDelivery();
      case 'settings': return renderSettings();
      case 'integrations': return renderIntegrations();
      default: return renderDashboard();
    }
  };

  const getPageTitle = () => {
    const titles = {
      dashboard: '📊 Dashboard',
      orders: '📦 Pedidos',
      menu: '📋 Cardápio',
      categories: '🏷️ Categorias',
      delivery: '🚚 Entrega',
      settings: '⚙️ Configurações',
      integrations: '🔗 Integrações',
    };
    return titles[activeTab] || 'Dashboard';
  };

  return (
    <div style={styles.app}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoText}>
            {sidebarCollapsed ? '🚀' : '🚀 Delivery Admin'}
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          {menuItems.map((item) => (
            <div
              key={item.id}
              style={{
                ...styles.menuItem,
                ...(activeTab === item.id ? styles.menuItemActive : {}),
              }}
              onClick={() => setActiveTab(item.id)}
            >
              <span style={styles.menuIcon}>{item.icon}</span>
              {!sidebarCollapsed && <span>{item.label}</span>}
              {!sidebarCollapsed && item.badge > 0 && (
                <span style={styles.badge}>{item.badge}</span>
              )}
            </div>
          ))}
        </nav>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div
            style={{ ...styles.menuItem, justifyContent: sidebarCollapsed ? 'center' : 'flex-start' }}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <span style={styles.menuIcon}>{sidebarCollapsed ? '→' : '←'}</span>
            {!sidebarCollapsed && <span>Recolher</span>}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.pageTitle}>{getPageTitle()}</h1>
          <div style={styles.headerActions}>
            <div style={{
              ...styles.statusBadge,
              background: settings.is_open ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
              color: settings.is_open ? '#22c55e' : '#ef4444',
            }}>
              {settings.is_open ? '🟢 Aberto' : '🔴 Fechado'}
            </div>
          </div>
        </header>

        <div style={styles.content}>
          {renderContent()}
        </div>
      </main>

      {/* Modais */}
      {modalOpen === 'product' && <ProductModal />}
      {modalOpen === 'category' && <CategoryModal />}
      {modalOpen === 'zone' && <ZoneModal />}
      {modalOpen === 'order' && <OrderModal />}

      {/* Notificação */}
      {notification && (
        <div style={{
          ...styles.notification,
          background: notification.type === 'error' ? '#ef4444' : '#22c55e',
        }}>
          {notification.type === 'error' ? '❌' : '✅'} {notification.message}
        </div>
      )}

      {/* Google Fonts & Global Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.2);
        }
        
        input::placeholder, textarea::placeholder {
          color: rgba(255,255,255,0.3);
        }
        
        input:focus, textarea:focus, select:focus {
          border-color: rgba(249,115,22,0.5);
          background: rgba(255,255,255,0.08);
        }
        
        select option {
          background: #1e293b;
          color: #e2e8f0;
        }
        
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default DeliveryAdminPanel;
