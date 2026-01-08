
// State Management
let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
let isEditing = false;
let editingId = null;

// DOM Elements
const contactsGrid = document.getElementById('contactsGrid');
const favoritesList = document.getElementById('favoritesList');
const emergencyList = document.getElementById('emergencyList');

const totalCountEl = document.getElementById('totalContactsCount');
const favoritesCountEl = document.getElementById('favoritesCount');
const emergencyCountEl = document.getElementById('emergencyCount');
const subtitleCountEl = document.getElementById('subtitleCount');

const searchInput = document.getElementById('searchInput');
const contactForm = document.getElementById('contactForm');
const modalElement = document.getElementById('addContactModal');
const modalTitle = document.querySelector('#addContactModal .modal-title');
const submitBtn = document.querySelector('#addContactModal button[type="submit"]');

const addContactModal = new bootstrap.Modal(modalElement);
const emptyState = document.getElementById('emptyState');

// Initial Render
document.addEventListener('DOMContentLoaded', function () {
    updateUI();
});

// Reset form when modal closes
modalElement.addEventListener('hidden.bs.modal', function () {
    contactForm.reset();
    contactForm.classList.remove('was-validated');
    isEditing = false;
    editingId = null;
    modalTitle.textContent = "Add New Contact";
    submitBtn.innerHTML = '<i class="fa-solid fa-check me-2"></i> Save Contact';
});

// --- Core Functions ---

function updateUI() {
    renderMainList();
    renderSidebars();
    updateStats();
}

function updateStats() {
    const total = contacts.length;
    const favorites = contacts.filter(function (c) { return c.isFavorite; }).length;
    const emergency = contacts.filter(function (c) { return c.isEmergency; }).length;

    totalCountEl.textContent = total;
    favoritesCountEl.textContent = favorites;
    emergencyCountEl.textContent = emergency;
    subtitleCountEl.textContent = total;
}

function renderMainList() {
    contactsGrid.innerHTML = '';

    // Filter by search only for the main list
    const searchTerm = searchInput.value.toLowerCase();
    const filteredContacts = contacts.filter(function (contact) {
        return contact.name.toLowerCase().includes(searchTerm) ||
            contact.phone.includes(searchTerm) ||
            (contact.email && contact.email.toLowerCase().includes(searchTerm));
    });

    if (filteredContacts.length === 0) {
        emptyState.classList.remove('d-none');
    } else {
        emptyState.classList.add('d-none');
        filteredContacts.forEach(function (contact) {
            const card = createContactCard(contact);
            contactsGrid.appendChild(card);
        });
    }
}

function renderSidebars() {
    // Favorites
    favoritesList.innerHTML = '';
    const favoriteContacts = contacts.filter(function (c) { return c.isFavorite; });

    if (favoriteContacts.length === 0) {
        favoritesList.innerHTML = '<div class="text-center py-4 text-muted small">No favorite contacts</div>';
    } else {
        favoriteContacts.forEach(function (contact) {
            favoritesList.appendChild(createMiniCard(contact));
        });
    }

    // Emergency
    emergencyList.innerHTML = '';
    const emergencyContacts = contacts.filter(function (c) { return c.isEmergency; });

    if (emergencyContacts.length === 0) {
        emergencyList.innerHTML = '<div class="text-center py-4 text-muted small">No emergency contacts</div>';
    } else {
        emergencyContacts.forEach(function (contact) {
            emergencyList.appendChild(createMiniCard(contact));
        });
    }
}

// --- Card Generators ---

function createContactCard(contact) {
    const col = document.createElement('div');
    // Change to col-md-6 to have 2 cards per row as requested
    col.className = 'col-12 col-md-6';

    const initials = getInitials(contact.name);

    // Determine colors based on first letter char code maybe, or random, consistent per user
    const colors = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981'];
    const avatarColor = colors[contact.name.length % colors.length];

    col.innerHTML = `
        <div class="contact-card h-100 d-flex flex-column">
            <div class="d-flex align-items-start gap-3 mb-3">
                <div class="contact-avatar s-60 contact-avatar-lg" style="background-color: ${avatarColor};">
                   ${initials}
                   ${contact.isFavorite ? '<div class="star-badge star-badge-lg"><i class="fa-solid fa-star"></i></div>' : ''}
                   ${contact.isEmergency ? '<div class="heart-badge-custom"><i class="fa-solid fa-heart"></i></div>' : ''}
                </div>
                <div class="flex-grow-1 overflow-hidden">
                    <h5 class="fw-bold mb-1 text-dark text-truncate">${contact.name}</h5>
                    <div class="text-muted small d-flex align-items-center gap-2 mb-2">
                         <div class="rounded-1 d-flex align-items-center justify-content-center text-primary bg-primary-subtle icon-box-sm">
                            <i class="fa-solid fa-phone icon-text-xs"></i>
                         </div>
                         ${contact.phone}
                    </div>
                </div>
            </div>
            
            <div class="mb-3 flex-grow-1">
                 ${contact.email ? `
                <div class="d-flex align-items-center gap-2 mb-2">
                    <div class="icon-badge bg-purple-subtle text-primary icon-badge-purple">
                        <i class="fa-solid fa-envelope"></i>
                    </div>
                    <span class="text-muted small text-truncate d-block max-w-100">${contact.email}</span>
                </div>
                ` : ''}

                 ${contact.address ? `
                <div class="d-flex align-items-center gap-2 mb-2">
                    <div class="icon-badge text-success icon-badge-green">
                        <i class="fa-solid fa-location-dot"></i>
                    </div>
                    <span class="text-muted small text-truncate d-block max-w-100">${contact.address}</span>
                </div>
                ` : ''}

                 ${contact.isEmergency ? `
                    <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-2 mt-1">
                        <i class="fa-solid fa-heart-pulse me-1"></i> Emergency
                    </span>
                 ` : ''}
            </div>

            <div class="card-actions bg-light rounded-3 p-2 d-flex align-items-center justify-content-between mt-auto">
                <div class="d-flex gap-2">
                    <a href="tel:${contact.phone}" class="btn-icon-action bg-white text-success border-0 shadow-sm btn-action-sm" title="Call">
                        <i class="fa-solid fa-phone"></i>
                    </a>
                    ${contact.email ? `
                    <a href="mailto:${contact.email}" class="btn-icon-action bg-white text-primary border-0 shadow-sm btn-action-sm" title="Email">
                        <i class="fa-solid fa-envelope"></i>
                    </a>` : ''}
                </div>
                <div class="d-flex gap-1 align-items-center text-muted">
                     <button class="btn p-1 border-0 ${contact.isFavorite ? 'text-warning' : 'text-secondary'}" onclick="toggleFavorite(${contact.id})" title="Favorite">
                        <i class="fa-${contact.isFavorite ? 'solid' : 'regular'} fa-star fs-5"></i>
                     </button>
                     <button class="btn p-1 border-0 ${contact.isEmergency ? 'text-danger' : 'text-secondary'}" onclick="toggleEmergency(${contact.id})" title="Emergency">
                        <i class="fa-solid fa-heart fs-5"></i>
                     </button>
                     <button class="btn p-1 border-0 text-secondary" onclick="editContact(${contact.id})" title="Edit">
                        <i class="fa-solid fa-pen fs-5"></i>
                     </button>
                     <button class="btn p-1 border-0 text-secondary" onclick="deleteContact(${contact.id})" title="Delete">
                        <i class="fa-solid fa-trash fs-5"></i>
                     </button>
                </div>
            </div>
        </div>
    `;
    return col;
}

function createMiniCard(contact) {
    const initials = getInitials(contact.name);
    // Colors for avatar
    const colors = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981'];
    const avatarColor = colors[contact.name.length % colors.length];

    const div = document.createElement('div');
    div.className = 'mini-contact-item';
    div.innerHTML = `
        <div class="d-flex align-items-center gap-3">
            <div class="mini-avatar" style="background-color: ${avatarColor};">${initials}</div>
            <div class="overflow-hidden">
                <h6 class="fw-bold mb-0 text-truncate truncate-120">${contact.name}</h6>
                <small class="text-muted">${contact.phone}</small>
            </div>
        </div>
        <a href="tel:${contact.phone}" class="btn-icon-action rounded-3 d-flex align-items-center justify-content-center btn-mini-call">
            <i class="fa-solid fa-phone"></i>
        </a>
    `;
    return div;
}

function getInitials(name) {
    return name.split(' ').map(function (n) { return n[0]; }).join('').substring(0, 2).toUpperCase();
}

// --- Event Listeners and Actions ---

// Search
searchInput.addEventListener('input', renderMainList);

// Add/Update Contact
contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
        e.stopPropagation();
        contactForm.classList.add('was-validated');
        return;
    }

    const contactData = {
        name: document.getElementById('contactName').value,
        phone: document.getElementById('contactPhone').value,
        email: document.getElementById('contactEmail').value,
        address: document.getElementById('contactAddress').value,
        category: document.getElementById('contactCategory').value,
        notes: document.getElementById('contactNotes').value,
        isFavorite: document.getElementById('checkFavorite').checked,
        isEmergency: document.getElementById('checkEmergency').checked
    };

    if (isEditing && editingId) {
        // Update existing
        const index = contacts.findIndex(function (c) { return c.id === editingId; });
        if (index !== -1) {
            contacts[index] = { ...contacts[index], ...contactData };
            showToast('Contact updated successfully!');
        }
    } else {
        // Create new
        const newContact = {
            id: Date.now(),
            ...contactData
        };
        contacts.push(newContact);
        showToast('Contact added successfully!');
    }

    saveData();
    updateUI();

    // Close modal
    addContactModal.hide();
});

// Edit Action
window.editContact = function (id) {
    const contact = contacts.find(function (c) { return c.id === id; });
    if (!contact) return;

    // Set editing state
    isEditing = true;
    editingId = id;

    // Fill Form
    document.getElementById('contactName').value = contact.name;
    document.getElementById('contactPhone').value = contact.phone;
    document.getElementById('contactEmail').value = contact.email || '';
    document.getElementById('contactAddress').value = contact.address || '';
    document.getElementById('contactCategory').value = contact.category || '';
    document.getElementById('contactNotes').value = contact.notes || '';
    document.getElementById('checkFavorite').checked = contact.isFavorite;
    document.getElementById('checkEmergency').checked = contact.isEmergency;

    // Update Modal UI
    modalTitle.textContent = "Update Contact";
    submitBtn.innerHTML = '<i class="fa-solid fa-rotate me-2"></i> Update Contact';

    // Show Modal
    addContactModal.show();
}

// Delete Action
let contactToDeleteId = null;
const deleteModalEl = document.getElementById('deleteModal');
const deleteModal = new bootstrap.Modal(deleteModalEl);
const deleteNameEl = document.getElementById('deleteContactName');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

window.deleteContact = function (id) {
    const contact = contacts.find(function (c) { return c.id === id; });
    if (contact) {
        contactToDeleteId = id;
        deleteNameEl.textContent = contact.name;
        deleteModal.show();
    }
}

// Confirm Delete Handler
confirmDeleteBtn.addEventListener('click', function () {
    if (contactToDeleteId) {
        contacts = contacts.filter(function (c) { return c.id !== contactToDeleteId; });
        saveData();
        updateUI();
        showToast('Contact deleted.');
        deleteModal.hide();
        contactToDeleteId = null;
    }
});

window.toggleFavorite = function (id) {
    const contact = contacts.find(function (c) { return c.id === id; });
    if (contact) {
        contact.isFavorite = !contact.isFavorite;
        saveData();
        updateUI();
    }
}

window.toggleEmergency = function (id) {
    const contact = contacts.find(function (c) { return c.id === id; });
    if (contact) {
        contact.isEmergency = !contact.isEmergency;
        saveData();
        updateUI();
    }
}

function saveData() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

function showToast(msg) {
    const toastEl = document.getElementById('liveToast');
    document.getElementById('toastMessage').textContent = msg;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}
