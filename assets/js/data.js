export default {
  profile: {
    name: "Ascjul Nur Hidayah",
    title: "Developer // Programmer",
    tagline: "Building practical software and exploring modern technologies.",
    heroBio: "Mahasiswa Sistem & Teknologi Informasi di Universitas Muhammadiyah Kendari. Saya membangun aplikasi web dan mendalami backend, basis data, serta DevOps.",
    location: "Kendari, Indonesia",
  },

  about: {
    background: "Selain menulis kode, saya ikut memproduksi materi visual untuk pers mahasiswa dan mengedit konten di Career Development Center kampus.",
    journey: "Perjalanan saya dimulai dari SMKN 6 Kendari, mengenal web development, lalu bereksplorasi ke React & Next.js, dan kini memperluas kemampuan ke backend, database, Docker, Git, serta DevOps tooling dan Linux.",
    interests: ["Web Development", "Backend", "Database", "DevOps", "Software Engineering", "Open Source"],
    philosophy: "Saya tertarik pada bagaimana teknologi dapat digunakan untuk membangun solusi yang praktis, efisien, dan dapat dikembangkan dalam jangka panjang."
  },

  // Journey / timeline belajar (adaptasi dari konsep LOGS/STAGES template)
  journey: [
    { year: "2021 — 2023", title: "SMKN 6 KENDARI", desc: "Mulai membangun fondasi teknologi dan mengenal web development." },
    { year: "EARLY DEV", title: "SCRIPTING DASAR", desc: "Memulai dari scripting sederhana dan eksplorasi komputer." },
    { year: "WEB DEV", title: "HTML · CSS · JS", desc: "Mempelajari fondasi web development front-end." },
    { year: "MODERN WEB", title: "REACT · NEXT.JS", desc: "Mulai mengeksplorasi framework modern untuk aplikasi web." },
    { year: "CURRENT", title: "BACKEND · DB · DEVOPS", desc: "Memperluas ke backend, database, Docker, Git, DevOps tooling, dan Linux." }
  ],

  skills: [
    { category: "Languages", items: [
      { name: "Java" }, { name: "Python" }, { name: "JavaScript" },
      { name: "TypeScript" }, { name: "PHP" }, { name: "Dart" }
    ]},
    { category: "Frontend", items: [
      { name: "HTML" }, { name: "CSS" }, { name: "React" }, { name: "Next.js" }
    ]},
    { category: "Backend", items: [
      { name: "Laravel" }, { name: "REST API" }
    ]},
    { category: "Database", items: [
      { name: "MySQL" }, { name: "PostgreSQL" }
    ]},
    { category: "DevOps / Tools", items: [
      { name: "Git" }, { name: "Docker" }, { name: "Linux" }
    ]}
  ],

  // Tiga komponen dari repositori ini untuk pratinjau tanpa Supabase.
  projects: [
    {
      name: "Project Arona",
      description: "Portofolio pribadi dengan lini masa pendidikan, pengalaman organisasi, dan galeri karya.",
      tags: ["HTML", "CSS", "JavaScript"],
      github: "https://github.com/zerone19/fortofolio",
      image: "assets/img/brand-logo.svg"
    },
    {
      name: "Portfolio Admin",
      description: "Dashboard untuk mengelola proyek, sertifikat, dan unggahan media melalui satu akun admin.",
      tags: ["React", "Vite", "Tailwind CSS"],
      github: "https://github.com/zerone19/fortofolio/tree/master/admin"
    },
    {
      name: "Portfolio API",
      description: "Skema data dan kebijakan akses untuk memisahkan pembacaan publik dari pengelolaan konten.",
      tags: ["PostgreSQL", "Supabase", "Storage"],
      github: "https://github.com/zerone19/fortofolio/tree/master/supabase"
    }
  ],

  experience: [
    {
      role: "MAGANG",
      org: "Badan Pusat Statistik",
      start: "2023",
      end: "2024",
      description: "Mengikuti program magang dan memperoleh pengalaman dalam lingkungan kerja profesional serta memahami proses kerja organisasi dan penggunaan teknologi dalam mendukung kebutuhan pekerjaan.",
      responsibilities: [],
      tech: []
    },
    {
      role: "ANGGOTA DIVISI DESAIN",
      org: "Unit Kegiatan Mahasiswa Pers — Universitas Muhammadiyah Kendari",
      start: "2025",
      end: "Sekarang",
      description: "Terlibat dalam kegiatan desain dan produksi kebutuhan visual organisasi.",
      responsibilities: [],
      tech: []
    },
    {
      role: "ANGGOTA",
      org: "HMPS Sistem dan Teknologi Informasi",
      start: "2025",
      end: "Sekarang",
      description: "Berpartisipasi dalam kegiatan organisasi mahasiswa di lingkungan Program Studi Sistem dan Teknologi Informasi.",
      responsibilities: [],
      tech: []
    },
    {
      role: "ANGGOTA",
      org: "KSPM — Universitas Muhammadiyah Kendari",
      start: "2026",
      end: "Sekarang",
      description: "Berpartisipasi dalam kegiatan organisasi dan pengembangan aktivitas komunitas mahasiswa.",
      responsibilities: [],
      tech: []
    },
    {
      role: "ANGGOTA BIDANG III",
      org: "HIPMI PT — Universitas Muhammadiyah Kendari",
      start: "2026",
      end: "Sekarang",
      description: "Terlibat dalam kegiatan dan program kerja organisasi pada Bidang III.",
      responsibilities: [],
      tech: []
    },
    {
      role: "EDITOR",
      org: "Career Development Center — Universitas Muhammadiyah Kendari",
      start: "2026",
      end: "Sekarang",
      description: "Terlibat dalam proses editing dan pengembangan materi yang berkaitan dengan kebutuhan Career Development Center.",
      responsibilities: [],
      tech: []
    }
  ],

  education: [
    {
      institution: "Universitas Muhammadiyah Kendari",
      program: "S1 SISTEM & TEKNOLOGI INFORMASI",
      period: "2024 — Sekarang",
      status: "CURRENT",
      gpa: "3.58",
      description: "Menempuh pendidikan di bidang Sistem dan Teknologi Informasi dengan fokus pengembangan pemahaman teknologi, sistem informasi, software development, dan penerapan teknologi dalam penyelesaian masalah."
    },
    {
      institution: "SMKN 6 Kendari",
      program: "SMK",
      period: "2021 — 2023",
      status: "",
      gpa: "",
      description: "Foundation / early development stage — membangun fondasi teknologi dan mengenal web development."
    }
  ],

  // Belum ada data sertifikat — array kosong + komponen siap pakai di main.js.
  certificates: [],

  // Belum ada data achievement — section otomatis disembunyikan jika kosong.
  achievements: [],

  contact: {
    email: "ascnurhidayah19@gmail.com",
    github: "https://github.com/zerone19",
    linkedin: "https://www.linkedin.com/in/ascjul-nurhidayah-409705288/",
    instagram: "https://www.instagram.com/asc_nasibungkus/",
    facebook: "https://www.facebook.com/profile.php?id=100073423365731",
  }
}
