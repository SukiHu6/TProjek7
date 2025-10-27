// Hitung total biaya
function calculateTotal(service, weight) {
    const prices = {
        'kilat': 12000,
        'reguler': 8000,
        'dryclean': 20000
    };
    return weight * prices[service];
}

// Update ringkasan pesanan
function updateOrderSummary() {
    const service = document.getElementById('service').value;
    const weight = document.getElementById('weight').value;
    
    const orderSummary = document.getElementById('orderSummary');
    
    if (service && weight) {
        const total = calculateTotal(service, weight);
        const serviceNames = {
            'kilat': 'Laundry Kilat',
            'reguler': 'Laundry Reguler',
            'dryclean': 'Dry Cleaning'
        };
        
        orderSummary.innerHTML = `
            <div class="summary-item">
                <span>Layanan:</span>
                <span>${serviceNames[service]}</span>
            </div>
            <div class="summary-item">
                <span>${service === 'dryclean' ? 'Jumlah Item:' : 'Berat:'}</span>
                <span>${weight} ${service === 'dryclean' ? 'item' : 'kg'}</span>
            </div>
            <div class="summary-item total">
                <span>Total Biaya:</span>
                <span>Rp ${total.toLocaleString('id-ID')}</span>
            </div>
        `;
    } else {
        orderSummary.innerHTML = '<p>Pilih layanan dan isi berat/jumlah untuk melihat ringkasan</p>';
    }
}

// Simpan ke localStorage
function saveOrderToLocalStorage(orderData) {
    let orders = JSON.parse(localStorage.getItem('laundryOrders')) || [];
    orders.push(orderData);
    localStorage.setItem('laundryOrders', JSON.stringify(orders));
}

// Load orders from localStorage saat halaman dimuat
function loadOrdersFromLocalStorage() {
    const orders = JSON.parse(localStorage.getItem('laundryOrders')) || [];
    const commentsContainer = document.getElementById('commentsContainer');
    const noComments = commentsContainer.querySelector('.no-comments');
    
    if (orders.length > 0) {
        if (noComments) {
            commentsContainer.removeChild(noComments);
        }
        
        // Tampilkan pesanan terbaru di atas
        orders.sort((a, b) => b.id - a.id).forEach(order => {
            const formattedDate = new Date(order.pickup).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const commentItem = document.createElement('div');
            commentItem.className = 'comment-item';
            commentItem.innerHTML = `
                <div class="comment-header">
                    <span>${order.name}</span>
                    <span>${formattedDate}</span>
                </div>
                <div class="comment-details">
                    <div class="comment-detail"><strong>Telepon:</strong> ${order.phone}</div>
                    <div class="comment-detail"><strong>Layanan:</strong> ${order.serviceName}</div>
                    <div class="comment-detail"><strong>Berat/Jumlah:</strong> ${order.weight} ${order.service === 'dryclean' ? 'item' : 'kg'}</div>
                    <div class="comment-detail"><strong>Total Biaya:</strong> Rp ${order.totalCost.toLocaleString('id-ID')}</div>
                </div>
                <div class="comment-detail"><strong>Alamat:</strong> ${order.address}</div>
                ${order.notes ? `<div class="comment-detail"><strong>Catatan:</strong> ${order.notes}</div>` : ''}
            `;
            
            commentsContainer.appendChild(commentItem);
        });
    }
}

// Event listeners untuk update ringkasan secara real-time
document.getElementById('service').addEventListener('change', updateOrderSummary);
document.getElementById('weight').addEventListener('input', updateOrderSummary);

// Form submission
document.getElementById('laundryForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Ambil nilai dari form
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const service = document.getElementById('service').value;
    const weight = document.getElementById('weight').value;
    const pickup = document.getElementById('pickup').value;
    const notes = document.getElementById('notes').value;
    
    // Validasi form
    if (!service || !weight) {
        alert('Silakan pilih layanan dan isi berat/jumlah terlebih dahulu!');
        return;
    }
    
    // Format tanggal untuk tampilan
    const pickupDate = new Date(pickup);
    const formattedDate = pickupDate.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Hitung total biaya
    const totalCost = calculateTotal(service, weight);
    
    // Format nama layanan untuk tampilan
    const serviceNames = {
        'kilat': 'Laundry Kilat',
        'reguler': 'Laundry Reguler',
        'dryclean': 'Dry Cleaning'
    };
    const serviceName = serviceNames[service];
    
    // Buat elemen komentar baru
    const commentItem = document.createElement('div');
    commentItem.className = 'comment-item';
    commentItem.innerHTML = `
        <div class="comment-header">
            <span>${name}</span>
            <span>${formattedDate}</span>
        </div>
        <div class="comment-details">
            <div class="comment-detail"><strong>Telepon:</strong> ${phone}</div>
            <div class="comment-detail"><strong>Layanan:</strong> ${serviceName}</div>
            <div class="comment-detail"><strong>Berat/Jumlah:</strong> ${weight} ${service === 'dryclean' ? 'item' : 'kg'}</div>
            <div class="comment-detail"><strong>Total Biaya:</strong> Rp ${totalCost.toLocaleString('id-ID')}</div>
        </div>
        <div class="comment-detail"><strong>Alamat:</strong> ${address}</div>
        ${notes ? `<div class="comment-detail"><strong>Catatan:</strong> ${notes}</div>` : ''}
    `;
    
    // Tambahkan komentar ke container
    const commentsContainer = document.getElementById('commentsContainer');
    const noComments = commentsContainer.querySelector('.no-comments');
    
    if (noComments) {
        commentsContainer.removeChild(noComments);
    }
    
    commentsContainer.insertBefore(commentItem, commentsContainer.firstChild);
    
    // Simpan ke localStorage
    const orderData = {
        id: Date.now(),
        name: name,
        phone: phone,
        address: address,
        service: service,
        serviceName: serviceName,
        weight: weight,
        pickup: pickup,
        notes: notes,
        totalCost: totalCost,
        orderDate: new Date().toISOString(),
        status: 'pending'
    };
    
    saveOrderToLocalStorage(orderData);
    
    // Tampilkan alert dan reset form
    alert('Pesanan Anda telah berhasil dikirim! Kami akan segera menghubungi Anda untuk konfirmasi.');
    this.reset();
    
    // Reset ringkasan pesanan
    updateOrderSummary();
});

// Smooth scrolling for navigation links
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        window.scrollTo({
            top: targetElement.offsetTop - 80,
            behavior: 'smooth'
        });
    });
});

// Load orders saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    loadOrdersFromLocalStorage();
});