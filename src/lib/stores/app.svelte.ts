import { browser } from '$app/environment';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Task = {
	id: string;
	title: string;
	subject: string;
	difficulty: Difficulty;
	dueDate: string;
	description: string;
	completed: boolean;
};

export type ScheduleItem = {
	id: string;
	date: string;
	time: string;
	activity: string;
	duration: string;
	location?: string;
};

export type JournalEntry = {
	id: string;
	date: string;
	mood: string;
	content: string;
};

export type ToastItem = {
	id: string;
	title: string;
	description?: string;
	type: 'success' | 'info' | 'warning';
};

function offsetDate(days: number): string {
	const d = new Date();
	d.setDate(d.getDate() + days);
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

export function getTodayStr(): string {
	return offsetDate(0);
}

const initialTasks: Task[] = [
	{
		id: '1',
		title: 'Esai Analisis Kebijakan Transportasi Umum',
		subject: 'Pengantar Ilmu Politik',
		difficulty: 'hard',
		dueDate: offsetDate(1),
		description: 'Minimal 1.500 kata dengan 4 sumber jurnal nasional atau laporan resmi Dinas Perhubungan.',
		completed: false
	},
	{
		id: '2',
		title: 'Laporan Praktikum Titrasi Asam-Basa',
		subject: 'Kimia Dasar I',
		difficulty: 'medium',
		dueDate: offsetDate(2),
		description: 'Lampirkan tabel pengamatan lab, perhitungan molaritas, dan pembahasan galat percobaan.',
		completed: false
	},
	{
		id: '3',
		title: 'Latihan Soal Integral Substitusi Bab 3',
		subject: 'Kalkulus II',
		difficulty: 'easy',
		dueDate: offsetDate(0),
		description: 'Kerjakan nomor 1 sampai 15 di buku catatan untuk persiapan kuis minggu depan.',
		completed: true
	},
	{
		id: '4',
		title: 'Bahan Presentasi Reformasi 1998',
		subject: 'Sejarah Indonesia Modern',
		difficulty: 'medium',
		dueDate: offsetDate(4),
		description: 'Susun 10 salindia bersama kelompok 3 beserta linimasa peristiwa Mei 1998.',
		completed: false
	},
	{
		id: '5',
		title: 'Ringkasan Bab Inflasi dan Suku Bunga',
		subject: 'Ekonomi Makro',
		difficulty: 'easy',
		dueDate: offsetDate(0),
		description: 'Buat rangkuman satu halaman dari materi pertemuan ke-6.',
		completed: false
	}
];

const initialSchedule: ScheduleItem[] = [
	{ id: 's1', date: offsetDate(0), time: '07:30', activity: 'Kuliah Kalkulus II', duration: '90 menit', location: 'Gedung B, Ruang 204' },
	{ id: 's2', date: offsetDate(0), time: '10:00', activity: 'Praktikum Kimia Dasar I', duration: '120 menit', location: 'Lab Kimia Dasar Lt. 2' },
	{ id: 's3', date: offsetDate(0), time: '12:30', activity: 'Istirahat & Makan Siang', duration: '60 menit', location: 'Kantin Fakultas' },
	{ id: 's4', date: offsetDate(0), time: '14:30', activity: 'Menulis Esai Kebijakan Publik', duration: '90 menit', location: 'Perpustakaan Pusat' },
	{ id: 's5', date: offsetDate(0), time: '19:00', activity: 'Diskusi Kelompok Sejarah', duration: '60 menit', location: 'Daring (Google Meet)' },
	{ id: 's6', date: offsetDate(1), time: '08:00', activity: 'Kuliah Pengantar Ilmu Politik', duration: '100 menit', location: 'Gedung A, Ruang 108' },
	{ id: 's7', date: offsetDate(1), time: '13:30', activity: 'Bimbingan Laporan Praktikum', duration: '60 menit', location: 'Ruang Asisten Lab' }
];

const initialJournals: JournalEntry[] = [
	{
		id: 'j1',
		date: offsetDate(0),
		mood: 'Produktif',
		content:
			'Hari ini cukup padat, tapi semua agenda utama berjalan sesuai rencana. Latihan soal kalkulus selesai lebih cepat sehingga ada waktu untuk menyusun kerangka esai di perpustakaan.'
	},
	{
		id: 'j2',
		date: offsetDate(-1),
		mood: 'Cukup Baik',
		content:
			'Mencoba membagi waktu belajar menjadi sesi 45 menit tanpa membuka ponsel. Hasilnya jauh lebih fokus saat membaca jurnal ekonomi.'
	},
	{
		id: 'j3',
		date: offsetDate(-2),
		mood: 'Lelah',
		content:
			'Kuliah pagi terasa berat karena tidur terlalu larut semalam. Malam ini perlu selesai belajar sebelum pukul 22.00 agar besok lebih segar.'
	}
];

const STORAGE_KEY = 'teras_mahasiswa_v2';

type PersistedData = {
	theme: 'light' | 'dark';
	username: string;
	email: string;
	major: string;
	tasks: Task[];
	scheduleItems: ScheduleItem[];
	journalEntries: JournalEntry[];
};

class AppStore {
	theme = $state<'light' | 'dark'>('light');
	isLoggedIn = $state(false);
	username = $state('Arya Mahendra');
	email = $state('arya.mahendra@mahasiswa.ac.id');
	major = $state('Ilmu Politik — Semester 4');
	tasks = $state<Task[]>(initialTasks);
	scheduleItems = $state<ScheduleItem[]>(initialSchedule);
	journalEntries = $state<JournalEntry[]>(initialJournals);
	toasts = $state<ToastItem[]>([]);
	initialized = $state(false);

	init() {
		if (!browser || this.initialized) return;
		this.initialized = true;
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw) as Partial<PersistedData>;
				if (parsed.theme === 'dark' || parsed.theme === 'light') this.theme = parsed.theme;
				if (parsed.username) this.username = parsed.username;
				if (parsed.email) this.email = parsed.email;
				if (parsed.major) this.major = parsed.major;
				if (Array.isArray(parsed.tasks)) this.tasks = parsed.tasks;
				if (Array.isArray(parsed.scheduleItems)) this.scheduleItems = parsed.scheduleItems;
				if (Array.isArray(parsed.journalEntries)) this.journalEntries = parsed.journalEntries;
			}
		} catch {
			// Ignore malformed storage
		}
		this.applyTheme();
	}

	private persist() {
		if (!browser) return;
		const payload: PersistedData = {
			theme: this.theme,
			username: this.username,
			email: this.email,
			major: this.major,
			tasks: this.tasks,
			scheduleItems: this.scheduleItems,
			journalEntries: this.journalEntries
		};
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
		} catch {
			// Ignore quota errors
		}
	}

	private applyTheme() {
		if (!browser) return;
		document.documentElement.classList.toggle('dark', this.theme === 'dark');
	}

	setTheme(next: 'light' | 'dark') {
		this.theme = next;
		this.applyTheme();
		this.persist();
	}

	toggleTheme() {
		this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
	}

	login(emailInput?: string) {
		this.isLoggedIn = true;
		if (emailInput && emailInput.trim()) {
			this.email = emailInput.trim();
			const namePart = emailInput.split('@')[0].replace(/[._-]/g, ' ');
			if (namePart.length > 1) {
				this.username = namePart
					.split(' ')
					.filter(Boolean)
					.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
					.join(' ');
			}
		}
		this.persist();
		this.pushToast('Berhasil masuk', `Halo, ${this.username.split(' ')[0]}.`, 'success');
	}

	register(name: string, emailInput: string) {
		this.username = name.trim() || 'Arya Mahendra';
		this.email = emailInput.trim() || 'arya.mahendra@mahasiswa.ac.id';
		this.isLoggedIn = true;
		this.persist();
		this.pushToast('Akun terdaftar', 'Ruang kerja belajarmu sudah siap dipakai.', 'success');
	}

	logout() {
		this.isLoggedIn = false;
		this.pushToast('Kamu telah keluar', 'Sesi ditutup dengan aman.', 'info');
	}

	addTask(task: Omit<Task, 'id' | 'completed'>) {
		const newTask: Task = {
			...task,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
			completed: false
		};
		this.tasks = [newTask, ...this.tasks];
		this.persist();
		this.pushToast('Tugas disimpan', newTask.title, 'success');
	}

	toggleTask(id: string) {
		let toggled: Task | undefined;
		this.tasks = this.tasks.map((t) => {
			if (t.id === id) {
				toggled = { ...t, completed: !t.completed };
				return toggled;
			}
			return t;
		});
		this.persist();
		if (toggled) {
			this.pushToast(
				toggled.completed ? 'Ditandai selesai' : 'Status dikembalikan ke aktif',
				toggled.title,
				toggled.completed ? 'success' : 'info'
			);
		}
	}

	deleteTask(id: string) {
		const target = this.tasks.find((t) => t.id === id);
		this.tasks = this.tasks.filter((t) => t.id !== id);
		this.persist();
		if (target) {
			this.pushToast('Tugas dihapus', target.title, 'warning');
		}
	}

	addScheduleItem(item: Omit<ScheduleItem, 'id'>) {
		const newItem: ScheduleItem = {
			...item,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()
		};
		this.scheduleItems = [...this.scheduleItems, newItem];
		this.persist();
		this.pushToast('Jadwal ditambahkan', `${newItem.time} — ${newItem.activity}`, 'success');
	}

	deleteScheduleItem(id: string) {
		const target = this.scheduleItems.find((s) => s.id === id);
		this.scheduleItems = this.scheduleItems.filter((s) => s.id !== id);
		this.persist();
		if (target) {
			this.pushToast('Kegiatan dihapus', target.activity, 'warning');
		}
	}

	addJournalEntry(entry: Omit<JournalEntry, 'id'>) {
		const newEntry: JournalEntry = {
			...entry,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()
		};
		this.journalEntries = [newEntry, ...this.journalEntries];
		this.persist();
		this.pushToast('Catatan jurnal disimpan', `Kondisi hari ini: ${newEntry.mood}`, 'success');
	}

	deleteJournalEntry(id: string) {
		this.journalEntries = this.journalEntries.filter((e) => e.id !== id);
		this.persist();
		this.pushToast('Catatan dihapus', 'Entri jurnal telah dihapus.', 'warning');
	}

	pushToast(title: string, description?: string, type: ToastItem['type'] = 'info') {
		const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
		this.toasts = [...this.toasts.slice(-2), { id, title, description, type }];
		if (browser) {
			setTimeout(() => this.dismissToast(id), 3200);
		}
	}

	dismissToast(id: string) {
		this.toasts = this.toasts.filter((t) => t.id !== id);
	}
}

export const appStore = new AppStore();
