import { useState } from "react";
import "./App.css";

// Ganti dengan URL backend Render kamu setelah deploy
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SECTIONS = [
  {
    id: "financial",
    title: "Data Finansial",
    icon: "💰",
    fields: [
      { name: "month_duration", label: "Durasi Kredit (bulan)", type: "number", min: 1, max: 72, placeholder: "mis. 24" },
      { name: "credit_amount", label: "Jumlah Kredit (DM)", type: "number", min: 100, placeholder: "mis. 5000" },
      { name: "payment_to_income_ratio", label: "Rasio Cicilan / Pendapatan (%)", type: "number", min: 1, max: 4, placeholder: "1-4" },
      { name: "n_credits", label: "Jumlah Kredit Aktif", type: "number", min: 1, max: 4, placeholder: "1-4" },
      { name: "n_guarantors", label: "Jumlah Penjamin", type: "number", min: 1, max: 2, placeholder: "1-2" },
    ],
  },
  {
    id: "personal",
    title: "Data Pribadi",
    icon: "👤",
    fields: [
      { name: "age", label: "Usia (tahun)", type: "number", min: 18, max: 80, placeholder: "mis. 35" },
      { name: "residence_since", label: "Lama Tinggal (tahun)", type: "number", min: 1, max: 4, placeholder: "1-4" },
    ],
  },
];

const DROPDOWNS = [
  {
    name: "status_account",
    label: "Status Rekening",
    icon: "🏦",
    options: [
      { value: "< 0 DM", label: "Saldo < 0 DM (Minus)" },
      { value: "0 to < 200 DM", label: "Saldo 0 s/d < 200 DM" },
      { value: ">= 200 DM", label: "Saldo ≥ 200 DM" },
      { value: "no checking account", label: "Tidak Punya Rekening" },
    ],
  },
  {
    name: "credit_history",
    label: "Riwayat Kredit",
    icon: "📋",
    options: [
      { value: "no credits taken/ all credits paid back duly", label: "Tidak ada / Semua lunas" },
      { value: "all credits at this bank paid back duly", label: "Semua lunas di bank ini" },
      { value: "existing credits paid back duly till now", label: "Kredit aktif, cicilan lancar" },
      { value: "delay in paying off in the past", label: "Pernah telat bayar" },
      { value: "critical account/ other credits existing (not at this bank)", label: "Akun kritis / kredit di bank lain" },
    ],
  },
  {
    name: "purpose",
    label: "Tujuan Kredit",
    icon: "🎯",
    options: [
      { value: "car (new)", label: "Mobil Baru" },
      { value: "car (used)", label: "Mobil Bekas" },
      { value: "furniture/equipment", label: "Furnitur / Peralatan" },
      { value: "radio/television", label: "Radio / TV" },
      { value: "domestic appliances", label: "Peralatan Rumah Tangga" },
      { value: "repairs", label: "Renovasi" },
      { value: "education", label: "Pendidikan" },
      { value: "retraining", label: "Pelatihan Ulang" },
      { value: "business", label: "Bisnis" },
      { value: "others", label: "Lainnya" },
    ],
  },
  {
    name: "status_savings",
    label: "Tabungan",
    icon: "💳",
    options: [
      { value: "< 100 DM", label: "Tabungan < 100 DM" },
      { value: "100 to < 500 DM", label: "Tabungan 100 s/d < 500 DM" },
      { value: "500 to < 1000 DM", label: "Tabungan 500 s/d < 1000 DM" },
      { value: ">= 1000 DM", label: "Tabungan ≥ 1000 DM" },
      { value: "unknown/ no savings account", label: "Tidak diketahui / Tidak ada" },
    ],
  },
  {
    name: "years_employment",
    label: "Lama Bekerja",
    icon: "💼",
    options: [
      { value: "unemployed", label: "Tidak Bekerja" },
      { value: "< 1 year", label: "< 1 Tahun" },
      { value: "1 to < 4 years", label: "1 s/d < 4 Tahun" },
      { value: "4 to < 7 years", label: "4 s/d < 7 Tahun" },
      { value: ">= 7 years", label: "≥ 7 Tahun" },
    ],
  },
  {
    name: "status_and_sex",
    label: "Status & Jenis Kelamin",
    icon: "👥",
    options: [
      { value: "male : single", label: "Pria - Lajang" },
      { value: "male : married/widowed", label: "Pria - Menikah / Duda" },
      { value: "male : divorced/separated", label: "Pria - Cerai / Pisah" },
      { value: "female : divorced/separated/married", label: "Wanita - Cerai/Pisah/Menikah" },
    ],
  },
  {
    name: "collateral",
    label: "Agunan",
    icon: "🏠",
    options: [
      { value: "none", label: "Tidak Ada" },
      { value: "car", label: "Kendaraan" },
      { value: "real estate", label: "Properti" },
      { value: "savings agreement/life insurance", label: "Tabungan / Asuransi Jiwa" },
    ],
  },
  {
    name: "housing",
    label: "Status Tempat Tinggal",
    icon: "🏡",
    options: [
      { value: "rent", label: "Sewa" },
      { value: "own", label: "Milik Sendiri" },
      { value: "for free", label: "Gratis / Fasilitas" },
    ],
  },
  {
    name: "job",
    label: "Jenis Pekerjaan",
    icon: "🧑‍💻",
    options: [
      { value: "unskilled - resident", label: "Tidak Terampil - Penduduk" },
      { value: "unemployed/ unskilled - non-resident", label: "Tidak Bekerja / Tidak Terampil" },
      { value: "skilled employee/ official", label: "Karyawan Terampil / Pegawai" },
      { value: "management/ self-employed/highly qualified employee", label: "Manajerial / Wiraswasta / Profesional" },
    ],
  },
  {
    name: "secondary_obligor",
    label: "Penjamin Tambahan",
    icon: "🤝",
    options: [
      { value: "none", label: "Tidak Ada" },
      { value: "co-applicant", label: "Co-Applicant" },
      { value: "guarantor", label: "Penjamin" },
    ],
  },
  {
    name: "other_installment_plans",
    label: "Cicilan Lain",
    icon: "📊",
    options: [
      { value: "none", label: "Tidak Ada" },
      { value: "bank", label: "Bank Lain" },
      { value: "stores", label: "Toko" },
    ],
  },
  {
    name: "telephone",
    label: "Telepon",
    icon: "📞",
    options: [
      { value: "none", label: "Tidak Ada" },
      { value: "yes, registered under the customers name", label: "Ada, Atas Nama Sendiri" },
    ],
  },
  {
    name: "is_foreign_worker",
    label: "Pekerja Asing",
    icon: "🌍",
    options: [
      { value: "yes", label: "Ya" },
      { value: "no", label: "Tidak" },
    ],
  },
];

const defaultForm = {
  month_duration: "", credit_amount: "", payment_to_income_ratio: "",
  residence_since: "", age: "", n_credits: "", n_guarantors: "",
  status_account: "", credit_history: "", purpose: "", status_savings: "",
  years_employment: "", status_and_sex: "", secondary_obligor: "",
  collateral: "", other_installment_plans: "", housing: "", job: "",
  telephone: "", is_foreign_worker: "",
};

export default function App() {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState(0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menghubungi server.");
    } finally {
      setLoading(false);
    }
  };

  const totalFields = SECTIONS.reduce((a, s) => a + s.fields.length, 0) + DROPDOWNS.length;
  const filledFields = Object.values(form).filter((v) => v !== "").length;
  const progress = Math.round((filledFields / totalFields) * 100);

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚖️</span>
            <div>
              <h1>KreditCheck</h1>
              <p>Sistem Prediksi Kelayakan Kredit</p>
            </div>
          </div>
          <div className="accuracy-badge">
            <span className="badge-dot"></span>
            Model Akurasi 68%
          </div>
        </div>
      </header>

      <main className="main">
        <div className="progress-bar-wrap">
          <div className="progress-label">
            <span>Kelengkapan Data</span>
            <span>{progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">📊 Data Finansial & Pribadi</h2>
          <div className="grid-2">
            {SECTIONS.flatMap((s) =>
              s.fields.map((f) => (
                <div className="field-group" key={f.name}>
                  <label>{s.icon} {f.label}</label>
                  <input
                    type="number"
                    name={f.name}
                    value={form[f.name]}
                    onChange={handleChange}
                    placeholder={f.placeholder}
                    min={f.min}
                    max={f.max}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">📋 Data Kategorikal</h2>
          <div className="grid-2">
            {DROPDOWNS.map((d) => (
              <div className="field-group" key={d.name}>
                <label>{d.icon} {d.label}</label>
                <select name={d.name} value={form[d.name]} onChange={handleChange}>
                  <option value="">-- Pilih --</option>
                  {d.options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <button className="predict-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <span className="spinner-wrap"><span className="spinner" /> Memproses...</span>
          ) : (
            "🔍 Prediksi Kelayakan Kredit"
          )}
        </button>

        {error && (
          <div className="alert error">
            <strong>⚠️ Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className={`result-card ${result.prediction === 1 ? "layak" : "tidak-layak"}`}>
            <div className="result-icon">
              {result.prediction === 1 ? "✅" : "❌"}
            </div>
            <div className="result-label">
              {result.prediction === 1 ? "LAYAK KREDIT" : "TIDAK LAYAK KREDIT"}
            </div>
            <p className="result-desc">
              {result.prediction === 1
                ? "Berdasarkan data yang dimasukkan, pemohon dinilai layak untuk mendapatkan kredit."
                : "Berdasarkan data yang dimasukkan, pemohon belum memenuhi kriteria kelayakan kredit."}
            </p>
            <div className="prob-bars">
              <div className="prob-item">
                <span>Probabilitas Layak</span>
                <div className="prob-track">
                  <div
                    className="prob-fill green"
                    style={{ width: `${(result.probability_layak * 100).toFixed(1)}%` }}
                  />
                </div>
                <span className="prob-pct">{(result.probability_layak * 100).toFixed(1)}%</span>
              </div>
              <div className="prob-item">
                <span>Probabilitas Tidak Layak</span>
                <div className="prob-track">
                  <div
                    className="prob-fill red"
                    style={{ width: `${(result.probability_tidak_layak * 100).toFixed(1)}%` }}
                  />
                </div>
                <span className="prob-pct">{(result.probability_tidak_layak * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Sistem Prediksi Kelayakan Kredit · Decision Tree Classifier · Proyek Data Mining</p>
      </footer>
    </div>
  );
}
