require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

app.use(express.json());

// ===================================
// === ENDPOINTS API DENGAN SUPABASE ===
// ===================================

app.get('/items', async (req, res) => {
  const { status } = req.query;
  let query = supabase.from('items').select('*').order('id', { ascending: true });

  if (status) {
    query = query.eq('status', status); 
  }

  const { data, error } = await query;

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
});

app.post('/items', async (req, res) => {
  const { nama, status, tanggalMasuk, tanggalSelesai } = req.body;

  if (!nama || !tanggalMasuk) {
    return res.status(400).json({ message: "Nama dan tanggalMasuk wajib diisi." });
  }

  const { data, error } = await supabase
    .from('items')
    .insert([
      {
        nama: nama,
        status: status || 'Sedang Dicuci',
        tanggalMasuk: tanggalMasuk,
        tanggalSelesai: tanggalSelesai || null,
      },
    ])
    .select();

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.status(201).json({ message: "Data sepatu berhasil ditambahkan.", data: data });
});

app.put('/items/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, tanggalSelesai } = req.body;

  const { data, error } = await supabase
    .from('items')
    .update({ status: status, tanggalSelesai: tanggalSelesai })
    .eq('id', id)
    .select();

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  if (data.length === 0) {
      return res.status(404).json({ message: "Data sepatu tidak ditemukan." });
  }
  res.json({ message: "Status sepatu berhasil diperbarui.", data: data });
});

app.delete('/items/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  const { data, error } = await supabase
    .from('items')
    .delete()
    .eq('id', id)
    .select();
    
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  if (data.length === 0) {
    return res.status(404).json({ message: "Data sepatu tidak ditemukan." });
  }
  res.json({ message: "Data sepatu berhasil dihapus." });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});