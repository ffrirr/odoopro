// screens/glossary.js: Footnote istilah Odoo yang tidak umum, untuk konteks soal.
// Hanya istilah di batang soal yang dijelaskan (bukan di pilihan jawaban),
// maksimal 3 per soal, supaya membantu memahami konteks tanpa membocorkan jawaban.

const GLOSSARY = [
  // Umum / antarmuka Odoo
  { term: 'chatter', pola: /\bchatter\b/i, arti: 'Panel diskusi di sisi kanan form record: tempat pesan, log note, dan aktivitas terjadwal.' },
  { term: 'log note', pola: /\blog note\b/i, arti: 'Catatan internal di chatter; hanya follower internal / yang di-@mention yang dapat notifikasi.' },
  { term: 'follower', pola: /\bfollowers?\b/i, arti: 'Orang/kontak yang mengikuti sebuah record dan menerima notifikasi perubahan/pesan di chatter.' },
  { term: 'multi-company', pola: /\bmulti-company\b/i, arti: 'Satu database dipakai beberapa perusahaan; record bisa dibatasi per perusahaan atau dibagikan.' },
  { term: 'computed field', pola: /\bcomputed fields?\b/i, arti: 'Field yang nilainya dihitung otomatis dari field lain, bukan diisi manual.' },
  { term: 'stored field', pola: /\bstored (in the database|fields?)\b/i, arti: 'Nilai field disimpan fisik di database, sehingga bisa dicari/diurutkan/difilter.' },
  { term: 'list view', pola: /\blist view\b/i, arti: 'Tampilan tabel baris-kolom untuk banyak record sekaligus.' },
  { term: 'kanban', pola: /\bkanban\b/i, arti: 'Tampilan kartu per kolom tahap (stage); kartu digeser untuk memindah tahap.' },
  { term: 'pivot', pola: /\bpivot\b/i, arti: 'Tampilan tabel silang untuk analisis angka per baris/kolom, mirip pivot table Excel.' },
  { term: 'activity', pola: /\bactivit(y|ies)\b/i, arti: 'Tugas terjadwal yang menempel di record (telepon, meeting, to-do) dengan deadline.' },
  { term: 'domain', pola: /\bdomain\b/i, arti: 'Aturan filter record ala Odoo, mis. hanya record dengan status tertentu yang tampil.' },
  { term: 'access rights', pola: /\baccess rights\b/i, arti: 'Hak akses per grup user: boleh baca/buat/ubah/hapus model tertentu.' },
  { term: 'record rule', pola: /\brecord rules?\b/i, arti: 'Aturan yang membatasi record mana saja yang boleh dilihat user, di atas access rights.' },
  { term: 'Studio', pola: /\bStudio\b/, arti: 'Modul Odoo untuk kustomisasi tampilan/field/automation tanpa coding.' },
  { term: 'automation rule', pola: /\bautomation( rules?)?\b/i, arti: 'Aturan otomatis: saat kondisi/trigger tertentu terjadi, Odoo menjalankan aksi sendiri.' },
  { term: 'server action', pola: /\bserver actions?\b/i, arti: 'Aksi yang dijalankan di server, mis. mengubah field banyak record sekaligus.' },
  { term: 'webhook', pola: /\bwebhooks?\b/i, arti: 'Notifikasi HTTP otomatis ke sistem lain saat event tertentu terjadi di Odoo.' },
  { term: 'portal user', pola: /\bportal( users?)?\b/i, arti: 'User eksternal (customer/vendor) dengan akses terbatas ke dokumen miliknya saja.' },
  { term: 'unit of measure (UoM)', pola: /\bunit of measure\b|\bUoM\b/i, arti: 'Satuan produk (pcs, kg, lusin, pack) dan konversi antar-satuannya.' },
  { term: 'attribute / variant', pola: /\battributes?\b|\bvariants?\b/i, arti: 'Attribute = sifat produk (warna, ukuran); variant = kombinasi spesifiknya yang jadi produk tersendiri.' },

  // Sales / CRM / marketing / website
  { term: 'pricelist', pola: /\bpricelist\b/i, arti: 'Daftar aturan harga: diskon, pembulatan, dan harga khusus per customer/produk/periode.' },
  { term: 'margin', pola: /\bmargins?\b/i, arti: 'Selisih harga jual dikurangi biaya (cost) produk.' },
  { term: 'commission', pola: /\bcommissions?\b/i, arti: 'Komisi sales: imbalan berbasis penjualan, bisa persen dari nilai atau berbasis target/pencapaian.' },
  { term: 'quotation', pola: /\bquotations?\b/i, arti: 'Penawaran harga ke customer; setelah dikonfirmasi berubah jadi sales order.' },
  { term: 'down payment', pola: /\bdown payment\b/i, arti: 'Uang muka: invoice sebagian sebelum barang/jasa diserahkan penuh.' },
  { term: 'credit note', pola: /\bcredit notes?\b/i, arti: 'Dokumen pembalik invoice, mis. untuk retur atau koreksi tagihan.' },
  { term: 'recurring', pola: /\brecurring\b/i, arti: 'Berulang terjadwal, mis. invoice langganan yang terbit tiap bulan.' },
  { term: 'lead', pola: /\bleads?\b(?!\s+time\b)/i, arti: 'Calon customer yang belum terqualifikasi; belum tentu jadi peluang penjualan.' },
  { term: 'opportunity', pola: /\bopportunit(y|ies)\b/i, arti: 'Peluang penjualan yang sudah terqualifikasi dan dikelola di pipeline CRM.' },
  { term: 'pipeline', pola: /\bpipeline\b/i, arti: 'Alur tahap penjualan di CRM, dari peluang baru sampai menang/kalah.' },
  { term: 'campaign', pola: /\bcampaigns?\b/i, arti: 'Rangkaian aktivitas marketing terkoordinasi (email, SMS, sosial) dalam satu program.' },
  { term: 'mailing', pola: /\bmailings?\b/i, arti: 'Pengiriman email massal ke daftar penerima (mass mailing).' },
  { term: 'checkout', pola: /\bcheckout\b/i, arti: 'Proses akhir belanja online: isi alamat, pilih pengiriman, lalu bayar.' },
  { term: 'coupon / promotion', pola: /\bcoupons?\b|\bpromotions?\b/i, arti: 'Program potongan/imbalan belanja dengan syarat tertentu, mis. kode kupon atau beli X gratis Y.' },
  { term: 'loyalty', pola: /\bloyalty\b/i, arti: 'Program poin kesetiaan: customer mengumpulkan poin dari belanja untuk ditukar imbalan.' },
  { term: 'gift card', pola: /\bgift cards?\b/i, arti: 'Kartu/kode saldo prabayar yang bisa dipakai membayar belanja.' },
  { term: 'eWallet', pola: /\beWallet\b/i, arti: 'Dompet digital di Odoo: saldo customer yang bisa diisi dan dipakai membayar.' },
  { term: 'combo product', pola: /\bcombo\b/i, arti: 'Produk paket: customer memilih kombinasi item dari beberapa pilihan dalam satu produk.' },
  { term: 'BOGO', pola: /\bBOGO\b/, arti: 'Buy One Get One: beli satu (atau sejumlah tertentu) gratis satu.' },
  { term: 'SEO', pola: /\bSEO\b/, arti: 'Search Engine Optimization: mengoptimalkan halaman agar mudah ditemukan mesin pencari.' },
  { term: 'building block / snippet', pola: /\bbuilding blocks?\b|\bsnippets?\b/i, arti: 'Blok konten siap pakai yang diseret ke halaman website (banner, teks, gambar, dll).' },
  { term: 'AI agent', pola: /\bAI agents?\b/i, arti: 'Asisten AI di Odoo yang menjawab/menjalankan tugas berdasarkan instruksi (prompt) dan sumber data yang diatur.' },
  { term: 'prompt', pola: /\bprompts?\b/i, arti: 'Instruksi teks yang diberikan ke AI untuk menentukan cara ia menjawab/bertindak.' },

  // Project / HR
  { term: 'milestone', pola: /\bmilestones?\b/i, arti: 'Titik pencapaian penting dalam proyek, dipakai menandai progres dan penagihan bertahap.' },
  { term: 'timesheet', pola: /\btimesheets?\b/i, arti: 'Catatan jam kerja per tugas/proyek, dasar penagihan jasa dan analisis biaya.' },
  { term: 'billable', pola: /\bbillable\b/i, arti: 'Jam/biaya yang bisa ditagihkan ke customer.' },
  { term: 'time off', pola: /\btime off\b/i, arti: 'Cuti/izin tidak masuk kerja yang diajukan dan disetujui di modul HR.' },
  { term: 'accrual allocation', pola: /\baccrual allocations?\b/i, arti: 'Jatah cuti yang bertambah bertahap seiring waktu, mis. sekian hari per bulan masa kerja.' },
  { term: 'allocation', pola: /\ballocations?\b/i, arti: 'Jatah yang diberikan, mis. jatah cuti karyawan untuk periode tertentu.' },
  { term: 'attendance', pola: /\battendance\b/i, arti: 'Catatan kehadiran: jam check-in dan check-out karyawan.' },
  { term: 'appraisal', pola: /\bappraisals?\b/i, arti: 'Penilaian kinerja karyawan berkala.' },
  { term: 'payroll', pola: /\bpayroll\b/i, arti: 'Penggajian: perhitungan gaji, tunjangan, potongan, dan slip gaji.' },

  // Accounting
  { term: 'journal', pola: /\bjournals?\b/i, arti: 'Buku jurnal akuntansi tempat transaksi sejenis dicatat (penjualan, pembelian, bank, kas).' },
  { term: 'analytic account', pola: /\banalytic( accounts?| distribution)?\b/i, arti: 'Label analisis biaya/pendapatan per proyek/departemen, di luar akun akuntansi utama.' },
  { term: 'reconciliation', pola: /\breconciliation\b/i, arti: 'Pencocokan baris mutasi bank dengan invoice/pembayaran di Odoo sampai klop.' },
  { term: 'fiscal position', pola: /\bfiscal positions?\b/i, arti: 'Aturan pajak khusus per customer/vendor, mis. pajak diganti/dibebaskan untuk ekspor.' },
  { term: 'depreciation', pola: /\bdepreciation\b/i, arti: 'Penyusutan nilai aset tetap secara bertahap selama masa manfaatnya.' },
  { term: 'accrual', pola: /\baccruals?\b/i, arti: 'Pengakuan pendapatan/biaya di periode terjadinya, meski uangnya belum diterima/dibayar.' },
  { term: 'deferred', pola: /\bdeferred\b/i, arti: 'Ditangguhkan: pendapatan/biaya diakui bertahap di periode-periode berikutnya.' },
  { term: 'asset', pola: /\bassets?\b/i, arti: 'Aset tetap perusahaan (mesin, kendaraan, peralatan) yang disusutkan nilainya.' },

  // Purchase / Inventory / MRP
  { term: 'RFQ', pola: /\bRFQ\b/, arti: 'Request for Quotation: permintaan penawaran harga ke vendor, sebelum jadi purchase order.' },
  { term: 'purchase order (PO)', pola: /\bpurchase orders?\b|\bPO\b/, arti: 'Pesanan pembelian resmi ke vendor.' },
  { term: 'vendor bill', pola: /\bvendor bills?\b/i, arti: 'Tagihan dari vendor yang dicatat sebagai utang pembelian.' },
  { term: 'replenishment', pola: /\breplenishment\b/i, arti: 'Pengisian ulang stok: Odoo mengusulkan pembelian/produksi saat stok menipis.' },
  { term: 'reorder point', pola: /\breorder( points?| rules?)?\b/i, arti: 'Aturan stok minimum-maksimum: bila stok di bawah minimum, Odoo usulkan pengisian sampai maksimum.' },
  { term: 'lead time', pola: /\blead times?\b/i, arti: 'Waktu tunggu dari pemesanan sampai barang diterima/siap.' },
  { term: 'lot / serial number', pola: /\blots?\b|\bserial numbers?\b/i, arti: 'Lot = kode kelompok produksi; serial number = nomor unik per unit, untuk penelusuran (traceability).' },
  { term: 'barcode', pola: /\bbarcodes?\b/i, arti: 'Kode garis/QR pada produk/lokasi yang dipindai untuk mempercepat operasi gudang/POS.' },
  { term: 'picking', pola: /\bpickings?\b/i, arti: 'Dokumen operasi gudang: penerimaan, pengiriman, atau transfer barang antar-lokasi.' },
  { term: 'valuation', pola: /\bvaluation\b/i, arti: 'Penilaian nilai persediaan di akuntansi, mis. manual atau otomatis saat barang bergerak.' },
  { term: 'FIFO', pola: /\bFIFO\b/, arti: 'First In First Out: stok yang masuk duluan dianggap keluar duluan untuk perhitungan biaya.' },
  { term: 'LIFO', pola: /\bLIFO\b/, arti: 'Last In First Out: stok yang masuk terakhir dianggap keluar duluan untuk perhitungan biaya.' },
  { term: 'landed cost', pola: /\blanded costs?\b/i, arti: 'Biaya tambahan sampai barang tiba (ongkir, bea) yang dibebankan ke nilai persediaan.' },
  { term: 'manufacturing order (MO)', pola: /\bmanufacturing orders?\b|\bMO\b/, arti: 'Perintah produksi: dokumen untuk membuat produk dari komponen sesuai BoM.' },
  { term: 'BoM (bill of materials)', pola: /\bBoM\b|\bbill of materials\b/i, arti: 'Resep produksi: daftar komponen dan jumlahnya untuk membuat satu produk.' },
  { term: 'kit / phantom BoM', pola: /\bkits?\b|\bphantom\b/i, arti: 'BoM tipe kit: produk dijual sebagai paket, tapi stok yang berkurang adalah komponennya.' },
  { term: 'work center', pola: /\bwork centers?\b/i, arti: 'Stasiun/mesin/area kerja tempat operasi produksi dilakukan, dengan kapasitas dan biayanya.' },
  { term: 'work order', pola: /\bwork orders?\b/i, arti: 'Perintah kerja per operasi produksi di work center tertentu, bagian dari MO.' },
  { term: 'routing', pola: /\brouting\b/i, arti: 'Urutan operasi produksi yang harus dilalui produk di work center-work center.' },
  { term: 'MPS', pola: /\bMPS\b|\bmaster production schedule\b/i, arti: 'Master Production Schedule: rencana produksi/pengadaan per periode berdasarkan perkiraan permintaan.' },
  { term: 'OEE', pola: /\bOEE\b/, arti: 'Overall Equipment Effectiveness: ukuran efektivitas mesin dari ketersediaan, kinerja, dan kualitas.' },
  { term: 'subcontracting', pola: /\bsubcontracting\b/i, arti: 'Produksi dikerjakan pihak ketiga: komponen dikirim ke subkontraktor, hasil jadi diterima kembali.' },
  { term: 'MTO (replenish on order)', pola: /\bMTO\b|\breplenish on order\b|\bmake to order\b/i, arti: 'Stok tidak disimpan: setiap ada pesanan, baru dibuatkan pembelian/produksi khusus untuk pesanan itu.' },
  { term: 'dropshipping', pola: /\bdropshipping\b/i, arti: 'Vendor mengirim barang langsung ke customer, tanpa lewat gudang kita.' },
  { term: 'putaway', pola: /\bputaway\b/i, arti: 'Aturan penempatan: barang masuk otomatis diarahkan ke lokasi penyimpanan tertentu.' },
  { term: 'removal strategy', pola: /\bremoval strateg(y|ies)\b/i, arti: 'Aturan pengambilan stok dari lokasi mana dulu, mis. FIFO/FEFO/lokasi terdekat.' },
  { term: 'storage category', pola: /\bstorage categor(y|ies)\b/i, arti: 'Kategori lokasi penyimpanan dengan batasan, mis. kapasitas berat/volume maksimum.' },
  { term: 'consignment', pola: /\bconsignment\b/i, arti: 'Stok titipan milik vendor/pihak lain yang disimpan di gudang kita.' },
  { term: 'EDI', pola: /\bEDI\b/, arti: 'Electronic Data Interchange: pertukaran dokumen bisnis antar-sistem secara elektronik terstandar.' },
  { term: 'POS', pola: /\bPOS\b|\bpoint of sale\b/i, arti: 'Point of Sale: kasir untuk penjualan langsung di toko.' },
];

// Istilah yang muncul di batang soal, urut sesuai kemunculannya, maks 3.
export function footnotesForQuestion(q) {
  if (!q || !q.soal) return [];
  const found = [];
  for (const entry of GLOSSARY) {
    const m = q.soal.match(entry.pola);
    if (m) found.push({ term: entry.term, arti: entry.arti, pos: m.index });
  }
  found.sort((a, b) => a.pos - b.pos);
  return found.slice(0, 3);
}

export function footnoteHtml(q) {
  const notes = footnotesForQuestion(q);
  if (notes.length === 0) return '';
  const items = notes.map(n =>
    `<div style="margin-top:2px;"><strong style="color:var(--color-ink);">${n.term}</strong> — ${n.arti}</div>`
  ).join('');
  return `
    <div style="margin-top:var(--space-3);padding-top:var(--space-2);border-top:1px dashed var(--color-border, #ddd);font-size:var(--text-xs, 12px);line-height:1.5;color:var(--color-muted, #666);text-align:left;">
      <div style="font-weight:600;letter-spacing:.02em;">Istilah di soal ini:</div>
      ${items}
    </div>`;
}
