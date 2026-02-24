/**
 * app.js — NV Imóveis · Sistema de Faturas
 * CRUD completo em localStorage
 */

const STORAGE_KEY = 'nv_faturas';

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateId() {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11)
        .replace(/[018]/g, c =>
            (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        );
}

function formatCurrency(value) {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
}

function today() {
    return new Date().toISOString().split('T')[0];
}

// ─── Storage ─────────────────────────────────────────────────────────────────

function loadAll() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch { return []; }
}

function saveAll(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// ─── CRUD ────────────────────────────────────────────────────────────────────

function createInvoice(data) {
    const list = loadAll();
    const invoice = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        // Cliente
        clientName: data.clientName || '',
        clientDoc: data.clientDoc || '',
        clientEmail: data.clientEmail || '',
        // Imóvel
        address: data.address || '',
        addressNumber: data.addressNumber || '',
        addressComplement: data.addressComplement || '',
        addressNeighborhood: data.addressNeighborhood || '',
        addressCity: data.addressCity || '',
        addressState: data.addressState || '',
        // Fatura
        invoiceType: data.invoiceType || 'Aluguel',
        value: parseFloat(String(data.value).replace(',', '.')) || 0,
        additionalItems: data.additionalItems || [], // [{desc, value}]
        periodFrom: data.periodFrom || '',
        periodTo: data.periodTo || '',
        dueDate: data.dueDate || '',
        emissionDate: data.emissionDate || today(),
        status: data.status || 'pendente', // pendente | paga | cancelada
        paymentMethod: data.paymentMethod || 'pix', // pix | boleto | dinheiro | transferencia
        notes: data.notes || '',
    };
    list.unshift(invoice);
    saveAll(list);
    return invoice;
}

function getInvoice(id) {
    return loadAll().find(inv => inv.id === id) || null;
}

function listInvoices() {
    return loadAll();
}

function deleteInvoice(id) {
    saveAll(loadAll().filter(inv => inv.id !== id));
}

function updateStatus(id, status) {
    const list = loadAll();
    const idx = list.findIndex(inv => inv.id === id);
    if (idx !== -1) {
        list[idx].status = status;
        if (status === 'paga') list[idx].paidAt = new Date().toISOString();
        saveAll(list);
        return list[idx];
    }
    return null;
}

function updateInvoice(id, data) {
    const list = loadAll();
    const idx = list.findIndex(inv => inv.id === id);
    if (idx !== -1) {
        list[idx] = { ...list[idx], ...data };
        saveAll(list);
        return list[idx];
    }
    return null;
}

// ─── URL Helper ──────────────────────────────────────────────────────────────

function generateInvoiceURL(id) {
    const base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    return `${base}fatura.html#id=${id}`;
}

// ─── Status helpers ──────────────────────────────────────────────────────────

const STATUS_LABEL = { pendente: 'Pendente', paga: 'Paga', cancelada: 'Cancelada' };
const STATUS_COLOR = { pendente: '#e03e20', paga: '#1acc27', cancelada: '#999' };
const STATUS_BG = { pendente: '#fff2a4', paga: '#f6f6f6', cancelada: '#f0f0f0' };

// ─── Exports (acessíveis globalmente) ────────────────────────────────────────

window.NV = {
    createInvoice,
    getInvoice,
    listInvoices,
    deleteInvoice,
    updateStatus,
    updateInvoice,
    generateInvoiceURL,
    formatCurrency,
    formatDate,
    STATUS_LABEL,
    STATUS_COLOR,
    STATUS_BG,
};
