let dataModal = [];
let dataPenjualan = [];
let idModalCounter = 1;
let idPenjualanCounter = 1;

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

function tambahModal() {
    const namaBarang = document.getElementById('namaBarangModal').value.trim();
    const hargaModal = parseInt(document.getElementById('hargaModal').value);

    // Validasi input
    if (!namaBarang) {
        alert('Nama barang harus diisi!');
        return;
    }
    if (!hargaModal || hargaModal <= 0) {
        alert('Harga modal harus diisi dan lebih dari 0!');
        return;
    }

    // Cek duplikasi nama barang
    if (dataModal.find(item => item.namaBarang.toLowerCase() === namaBarang.toLowerCase())) {
        alert('Barang dengan nama tersebut sudah ada!');
        return;
    }

    const waktu = new Date().toLocaleString('id-ID');

    // Tambah ke data modal
    const modal = {
        id: idModalCounter++,
        namaBarang,
        hargaModal,
        waktu
    };

    dataModal.push(modal);

    // Reset form
    document.getElementById('namaBarangModal').value = '';
    document.getElementById('hargaModal').value = '';

    // Update tampilan
    updateTabelModal();
    updatePilihanBarang();
    updateRingkasan();
}

function tambahPenjualan() {
    const namaBarang = document.getElementById('pilihBarang').value;
    const hargaJual = parseInt(document.getElementById('hargaJual').value);

    // Validasi input
    if (!namaBarang) {
        alert('Pilih barang terlebih dahulu!');
        return;
    }
    if (!hargaJual || hargaJual <= 0) {
        alert('Harga jual harus diisi dan lebih dari 0!');
        return;
    }

    // Cari data modal
    const modalBarang = dataModal.find(item => item.namaBarang === namaBarang);
    if (!modalBarang) {
        alert('Data modal barang tidak ditemukan!');
        return;
    }

    const hargaModal = modalBarang.hargaModal;
    const keuntungan = hargaJual - hargaModal;
    const margin = ((keuntungan / hargaJual) * 100).toFixed(1);
    const waktu = new Date().toLocaleString('id-ID');

    // Tambah ke data penjualan
    const penjualan = {
        id: idPenjualanCounter++,
        namaBarang,
        hargaModal,
        hargaJual,
        keuntungan,
        margin,
        waktu
    };

    dataPenjualan.push(penjualan);

    // Reset form
    document.getElementById('pilihBarang').value = '';
    document.getElementById('hargaJual').value = '';

    // Update tampilan
    updateTabelPenjualan();
    updateRingkasan();
}

function hapusModal(id) {
    if (confirm('Yakin ingin hapus data modal ini?')) {
        const namaBarang = dataModal.find(item => item.id === id)?.namaBarang;
        
        // Hapus penjualan terkait
        dataPenjualan = dataPenjualan.filter(item => item.namaBarang !== namaBarang);
        
        // Hapus modal
        dataModal = dataModal.filter(item => item.id !== id);
        
        updateTabelModal();
        updateTabelPenjualan();
        updatePilihanBarang();
        updateRingkasan();
    }
}

function hapusPenjualan(id) {
    if (confirm('Yakin ingin hapus data penjualan ini?')) {
        dataPenjualan = dataPenjualan.filter(item => item.id !== id);
        updateTabelPenjualan();
        updateRingkasan();
    }
}

function updateTabelModal() {
    const tbody = document.getElementById('tabelModal');
    
    if (dataModal.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">Belum ada data modal. Silakan tambah modal barang di atas.</td></tr>';
        return;
    }

    tbody.innerHTML = dataModal.map(item => `
        <tr>
            <td>${item.namaBarang}</td>
            <td class="currency">${formatRupiah(item.hargaModal)}</td>
            <td>${item.waktu}</td>
            <td>
                <button class="delete-btn" onclick="hapusModal(${item.id})">Hapus</button>
            </td>
        </tr>
    `).join('');
}

function updateTabelPenjualan() {
    const tbody = document.getElementById('tabelPenjualan');
    
    if (dataPenjualan.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">Belum ada data penjualan. Silakan tambah penjualan di atas.</td></tr>';
        return;
    }

    tbody.innerHTML = dataPenjualan.map(item => `
        <tr>
            <td>${item.namaBarang}</td>
            <td class="currency">${formatRupiah(item.hargaModal)}</td>
            <td class="currency">${formatRupiah(item.hargaJual)}</td>
            <td class="currency ${item.keuntungan >= 0 ? 'profit-cell' : 'loss-cell'}">${formatRupiah(item.keuntungan)}</td>
            <td class="${item.keuntungan >= 0 ? 'profit-cell' : 'loss-cell'}">${item.margin}%</td>
            <td>${item.waktu}</td>
            <td>
                <button class="delete-btn" onclick="hapusPenjualan(${item.id})">Hapus</button>
            </td>
        </tr>
    `).join('');
}

function updatePilihanBarang() {
    const select = document.getElementById('pilihBarang');
    const currentValue = select.value;
    
    select.innerHTML = '<option value="">-- Pilih Barang --</option>';
    
    dataModal.forEach(item => {
        const option = document.createElement('option');
        option.value = item.namaBarang;
        option.textContent = `${item.namaBarang} (Modal: ${formatRupiah(item.hargaModal)})`;
        select.appendChild(option);
    });
    
    // Restore previous selection if still valid
    if (currentValue && dataModal.find(item => item.namaBarang === currentValue)) {
        select.value = currentValue;
    }
}

function updateRingkasan() {
    const totalModal = dataModal.reduce((sum, item) => sum + item.hargaModal, 0);
    const totalPenjualan = dataPenjualan.reduce((sum, item) => sum + item.hargaJual, 0);
    const totalKeuntungan = dataPenjualan.reduce((sum, item) => sum + item.keuntungan, 0);
    const marginKeuntungan = totalPenjualan > 0 ? ((totalKeuntungan / totalPenjualan) * 100).toFixed(1) : 0;

    document.getElementById('totalModal').textContent = formatRupiah(totalModal);
    document.getElementById('totalPenjualan').textContent = formatRupiah(totalPenjualan);
    
    const keuntunganElement = document.getElementById('keuntunganBersih');
    keuntunganElement.textContent = formatRupiah(totalKeuntungan);
    keuntunganElement.className = totalKeuntungan >= 0 ? 'amount profit' : 'amount loss';
    
    const marginElement = document.getElementById('marginKeuntungan');
    marginElement.textContent = marginKeuntungan + '%';
    marginElement.className = totalKeuntungan >= 0 ? 'amount profit' : 'amount loss';
}

// Event listener untuk Enter key pada input saja
document.getElementById('namaBarangModal').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') tambahModal();
});

document.getElementById('hargaModal').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') tambahModal();
});

document.getElementById('pilihBarang').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') tambahPenjualan();
});

document.getElementById('hargaJual').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') tambahPenjualan();
});

// Auto-fill harga jual berdasarkan pilihan barang
document.getElementById('pilihBarang').addEventListener('change', function() {
    const namaBarang = this.value;
    if (namaBarang) {
        const modalBarang = dataModal.find(item => item.namaBarang === namaBarang);
        if (modalBarang) {
            // Set harga jual sebagai saran (harga modal + 30% margin)
            const saranHarga = Math.ceil(modalBarang.hargaModal * 1.3 / 1000) * 1000;
            document.getElementById('hargaJual').placeholder = `Saran: ${saranHarga}`;
        }
    } else {
        document.getElementById('hargaJual').placeholder = "15000";
    }
});