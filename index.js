const express = require('express');
const fs = require('fs'); 
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const dataPath = './items.json';

const readData = () => {
  const jsonData = fs.readFileSync(dataPath);
  return JSON.parse(jsonData);
};

const writeData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// ===================================
//  ENDPOINTS API 
// ===================================

app.get('/items', (req, res) => {
  const items = readData();
  const { status } = req.query; 

  if (status) {
    const filteredItems = items.filter(
      (item) => item.status.toLowerCase() === status.toLowerCase()
    );
    return res.json(filteredItems);
  }

  res.json(items);
});

app.post('/items', (req, res) => {
  const items = readData();
  const newItem = {
    id: items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1, 
    nama: req.body.nama,
    status: req.body.status || "Sedang Dicuci", 
    tanggalMasuk: req.body.tanggalMasuk,
    tanggalSelesai: req.body.tanggalSelesai || "-" 
  };

  if (!newItem.nama || !newItem.tanggalMasuk) {
    return res.status(400).json({ message: "Nama dan tanggalMasuk wajib diisi." });
  }

  items.push(newItem);
  writeData(items);
  res.status(201).json({ message: "Data sepatu berhasil ditambahkan." });
});

app.put('/items/:id', (req, res) => {
  const items = readData();
  const id = parseInt(req.params.id);
  const itemIndex = items.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ message: "Data sepatu tidak ditemukan." });
  }

  items[itemIndex] = {
    ...items[itemIndex],
    status: req.body.status || items[itemIndex].status,
    tanggalSelesai: req.body.tanggalSelesai || items[itemIndex].tanggalSelesai
  };

  writeData(items);
  res.json({ message: "Status sepatu berhasil diperbarui." });
});

app.delete('/items/:id', (req, res) => {
  let items = readData();
  const id = parseInt(req.params.id);
  const itemIndex = items.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ message: "Data sepatu tidak ditemukan." });
  }

  items.splice(itemIndex, 1);

  writeData(items);
  res.json({ message: "Data sepatu berhasil dihapus." });
});


app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});