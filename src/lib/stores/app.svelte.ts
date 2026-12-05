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
	isShared?: boolean;
	proofImageUrl?: string | null;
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

export type SubjectItem = {
	id: string;
	name: string;
};

export type ToastItem = {
	id: string;
	title: string;
	description?: string;
	type: 'success' | 'info' | 'warning';
};

type AuthResult = {
	ok: boolean;
	error?: string;
	needsEmailConfirmation?: boolean;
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

export function motionDuration(ms: number): number {
	if (browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return 0;
	}
	return ms;
}

const STORAGE_KEY = 'teras_mahasiswa_v3';

type PersistedData = {
	theme: 'light' | 'dark';
	username: string;
	email: string;
	major: string;
	tasks: Task[];
	scheduleItems: ScheduleItem[];
	journalEntries: JournalEntry[];
	subjects?: SubjectItem[];
};

async function apiJson<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data?: T; error?: string }> {
	try {
		const res = await fetch(url, {
			...init,
			headers: {
				'Content-Type': 'application/json',
				...(init?.headers ?? {})
			}
		});
		const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
		if (!res.ok) {
			return { ok: false, error: payload.error || 'Terjadi kesalahan saat menghubungi server.' };
		}
		return { ok: true, data: payload };
	} catch {
		return { ok: false, error: 'Gagal terhubung ke server. Periksa koneksi internetmu.' };
	}
}

class AppStore {
	theme = $state<'light' | 'dark'>('light');
	isLoggedIn = $state(false);
	supabaseConfigured = $state(false);
	username = $state('Mahasiswa');
	email = $state('');
	major = $state('');
	friendCode = $state('');
	tasks = $state<Task[]>([]);
	scheduleItems = $state<ScheduleItem[]>([]);
	journalEntries = $state<JournalEntry[]>([]);
	subjects = $state<SubjectItem[]>([]);
	toasts = $state<ToastItem[]>([]);
	initialized = $state(false);
	storageError = $state<string | null>(null);

	async init(options?: {
		supabaseConfigured?: boolean;
		sessionUser?: { id: string; email: string } | null;
	}) {
		if (!browser || this.initialized) return;

		this.supabaseConfigured = Boolean(options?.supabaseConfigured);

		if (this.supabaseConfigured) {
			try {
				const savedTheme = localStorage.getItem('teras_theme');
				if (savedTheme === 'dark' || savedTheme === 'light') {
					this.theme = savedTheme;
					this.applyTheme();
				}
			} catch {
				// Ignore local theme read error
			}

			if (options?.sessionUser) {
				this.isLoggedIn = true;
				this.email = options.sessionUser.email;
				await this.loadWorkspace();
			} else {
				this.tasks = [];
				this.scheduleItems = [];
				this.journalEntries = [];
				this.subjects = [];
			}

			this.initialized = true;
			this.applyTheme();
			return;
		}

		// Mode lokal (fallback sebelum .env Supabase diisi)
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
				if (Array.isArray(parsed.subjects)) this.subjects = parsed.subjects;
			}
			this.storageError = null;
		} catch {
			this.storageError = 'Data tersimpan di browser tidak dapat dibaca. Menampilkan data bawaan.';
		} finally {
			this.initialized = true;
			this.applyTheme();
		}
	}

	async loadWorkspace() {
		if (!this.supabaseConfigured) return;

		const [profileRes, tasksRes, scheduleRes, journalRes, subjectsRes] = await Promise.all([
			apiJson<{ profile: { fullName: string; email: string; major: string; theme: 'light' | 'dark'; friendCode?: string } }>('/api/profile'),
			apiJson<{ tasks: Task[] }>('/api/tasks'),
			apiJson<{ scheduleItems: ScheduleItem[] }>('/api/schedule'),
			apiJson<{ journalEntries: JournalEntry[] }>('/api/journal'),
			apiJson<{ subjects: SubjectItem[] }>('/api/subjects')
		]);

		if (profileRes.ok && profileRes.data?.profile) {
			this.username = profileRes.data.profile.fullName;
			this.email = profileRes.data.profile.email;
			this.major = profileRes.data.profile.major || 'Mahasiswa';
			this.theme = profileRes.data.profile.theme;
			this.friendCode = profileRes.data.profile.friendCode ?? '';
			this.applyTheme();
		}

		if (tasksRes.ok && tasksRes.data) {
			this.tasks = tasksRes.data.tasks;
		}
		if (scheduleRes.ok && scheduleRes.data) {
			this.scheduleItems = scheduleRes.data.scheduleItems;
		}
		if (journalRes.ok && journalRes.data) {
			this.journalEntries = journalRes.data.journalEntries;
		}
		if (subjectsRes.ok && subjectsRes.data) {
			this.subjects = subjectsRes.data.subjects;
		}

		const firstError = profileRes.error || tasksRes.error || scheduleRes.error || journalRes.error || subjectsRes.error;
		this.storageError = firstError ?? null;
	}

	clearStorageError() {
		this.storageError = null;
	}

	private persistLocal() {
		if (!browser || this.supabaseConfigured) return;
		const payload: PersistedData = {
			theme: this.theme,
			username: this.username,
			email: this.email,
			major: this.major,
			tasks: this.tasks,
			scheduleItems: this.scheduleItems,
			journalEntries: this.journalEntries,
			subjects: this.subjects
		};
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
			this.storageError = null;
		} catch {
			this.storageError = 'Perubahan tidak dapat disimpan ke penyimpanan browser. Periksa ruang penyimpanan perangkatmu.';
		}
	}

	private applyTheme() {
		if (!browser) return;
		document.documentElement.classList.toggle('dark', this.theme === 'dark');
		try {
			localStorage.setItem('teras_theme', this.theme);
		} catch {
			// Ignore local theme write error
		}
	}

	async setTheme(next: 'light' | 'dark') {
		this.theme = next;
		this.applyTheme();

		if (this.supabaseConfigured && this.isLoggedIn) {
			await apiJson('/api/profile', {
				method: 'PATCH',
				body: JSON.stringify({ theme: next })
			});
			return;
		}

		this.persistLocal();
	}

	toggleTheme() {
		void this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
	}

	async updateProfile(input: { fullName: string; major: string }): Promise<{ ok: boolean; error?: string }> {
		const fullName = input.fullName.trim();
		const major = input.major.trim();

		if (!fullName) {
			return { ok: false, error: 'Nama lengkap tidak boleh kosong.' };
		}

		if (this.supabaseConfigured) {
			const res = await apiJson('/api/profile', {
				method: 'PATCH',
				body: JSON.stringify({ fullName, major })
			});

			if (!res.ok) {
				this.storageError = res.error ?? 'Gagal menyimpan perubahan profil.';
				return { ok: false, error: this.storageError };
			}
		}

		this.username = fullName;
		this.major = major;
		this.persistLocal();
		this.pushToast('Profil diperbarui', 'Data profilmu sudah disimpan.', 'success');
		return { ok: true };
	}

	async login(emailInput: string, passwordInput: string): Promise<AuthResult> {
		if (this.supabaseConfigured) {
			const res = await apiJson<{ user: { id: string; email: string } }>('/api/auth/login', {
				method: 'POST',
				body: JSON.stringify({ email: emailInput, password: passwordInput })
			});

			if (!res.ok) {
				return { ok: false, error: res.error };
			}

			this.isLoggedIn = true;
			this.email = res.data?.user.email ?? emailInput.trim();
			await this.loadWorkspace();
			this.pushToast('Berhasil masuk', `Halo, ${this.username.split(' ')[0]}.`, 'success');
			return { ok: true };
		}

		// Mode lokal fallback
		this.isLoggedIn = true;
		if (emailInput.trim()) {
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
		this.persistLocal();
		this.pushToast('Berhasil masuk', `Halo, ${this.username.split(' ')[0]}.`, 'success');
		return { ok: true };
	}

	async register(name: string, majorInput: string, emailInput: string, passwordInput: string): Promise<AuthResult> {
		if (this.supabaseConfigured) {
			const res = await apiJson<{ needsEmailConfirmation?: boolean }>('/api/auth/register', {
				method: 'POST',
				body: JSON.stringify({
					fullName: name,
					major: majorInput,
					email: emailInput,
					password: passwordInput
				})
			});

			if (!res.ok) {
				return { ok: false, error: res.error };
			}

			if (res.data?.needsEmailConfirmation) {
				this.pushToast('Pendaftaran berhasil', 'Periksa emailmu untuk verifikasi akun sebelum masuk.', 'info');
				return { ok: true, needsEmailConfirmation: true };
			}

			this.isLoggedIn = true;
			await this.loadWorkspace();
			this.pushToast('Akun terdaftar', 'Ruang kerja belajarmu sudah siap dipakai.', 'success');
			return { ok: true, needsEmailConfirmation: false };
		}

		// Mode lokal fallback
		this.username = name.trim() || 'Arya Mahendra';
		this.email = emailInput.trim() || 'arya.mahendra@mahasiswa.ac.id';
		if (majorInput.trim()) this.major = majorInput.trim();
		this.isLoggedIn = true;
		this.persistLocal();
		this.pushToast('Akun terdaftar', 'Ruang kerja belajarmu sudah siap dipakai.', 'success');
		return { ok: true };
	}

	async logout() {
		if (this.supabaseConfigured) {
			await apiJson('/api/auth/logout', { method: 'POST' });
			this.tasks = [];
			this.scheduleItems = [];
			this.journalEntries = [];
			this.subjects = [];
		}
		this.isLoggedIn = false;
		this.pushToast('Kamu telah keluar', 'Sesi ditutup dengan aman.', 'info');
	}

	async addSubject(nameInput: string): Promise<{ ok: boolean; subject?: SubjectItem; error?: string }> {
		const name = nameInput.trim();
		if (!name) {
			return { ok: false, error: 'Nama mata kuliah tidak boleh kosong.' };
		}

		const existing = this.subjects.find((s) => s.name.toLowerCase() === name.toLowerCase());
		if (existing) {
			return { ok: true, subject: existing };
		}

		if (this.supabaseConfigured) {
			const res = await apiJson<{ subject: SubjectItem }>('/api/subjects', {
				method: 'POST',
				body: JSON.stringify({ name })
			});

			if (!res.ok || !res.data?.subject) {
				this.storageError = res.error ?? 'Gagal menyimpan mata kuliah.';
				return { ok: false, error: this.storageError };
			}

			this.subjects = [...this.subjects, res.data.subject].sort((a, b) => a.name.localeCompare(b.name));
			this.pushToast('Mata kuliah disimpan', res.data.subject.name, 'success');
			return { ok: true, subject: res.data.subject };
		}

		const newSubject: SubjectItem = {
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
			name
		};
		this.subjects = [...this.subjects, newSubject].sort((a, b) => a.name.localeCompare(b.name));
		this.persistLocal();
		this.pushToast('Mata kuliah disimpan', newSubject.name, 'success');
		return { ok: true, subject: newSubject };
	}

	async deleteSubject(id: string): Promise<{ ok: boolean; error?: string }> {
		const target = this.subjects.find((s) => s.id === id);
		if (!target) return { ok: false };

		if (this.supabaseConfigured) {
			const res = await apiJson(`/api/subjects/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				this.storageError = res.error ?? 'Gagal menghapus mata kuliah.';
				return { ok: false, error: this.storageError };
			}
		}

		this.subjects = this.subjects.filter((s) => s.id !== id);
		this.persistLocal();
		this.pushToast('Mata kuliah dihapus', target.name, 'warning');
		return { ok: true };
	}

	async addTask(task: Omit<Task, 'id' | 'completed'>): Promise<{ ok: boolean; error?: string }> {
		if (this.supabaseConfigured) {
			const res = await apiJson<{ task: Task }>('/api/tasks', {
				method: 'POST',
				body: JSON.stringify(task)
			});

			if (!res.ok || !res.data?.task) {
				this.storageError = res.error ?? 'Gagal menyimpan tugas baru.';
				return { ok: false, error: this.storageError };
			}

			this.tasks = [res.data.task, ...this.tasks];
			this.pushToast('Tugas disimpan', res.data.task.title, 'success');
			return { ok: true };
		}

		const newTask: Task = {
			...task,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
			completed: false
		};
		this.tasks = [newTask, ...this.tasks];
		this.persistLocal();
		this.pushToast('Tugas disimpan', newTask.title, 'success');
		return { ok: true };
	}

	async toggleTask(id: string) {
		const current = this.tasks.find((t) => t.id === id);
		if (!current) return;
		const nextCompleted = !current.completed;

		this.tasks = this.tasks.map((t) =>
			t.id === id ? { ...t, completed: nextCompleted, isShared: nextCompleted ? t.isShared : false } : t
		);

		if (this.supabaseConfigured) {
			const res = await apiJson<{ task: Task }>(`/api/tasks/${id}`, {
				method: 'PATCH',
				body: JSON.stringify({ completed: nextCompleted })
			});

			if (!res.ok) {
				this.tasks = this.tasks.map((t) => (t.id === id ? current : t));
				this.storageError = res.error ?? 'Gagal memperbarui status tugas.';
				return;
			}
		} else {
			this.persistLocal();
		}

		this.pushToast(
			nextCompleted ? 'Ditandai selesai' : 'Status dikembalikan ke aktif',
			current.title,
			nextCompleted ? 'success' : 'info'
		);
	}

	async toggleTaskShared(id: string) {
		const current = this.tasks.find((t) => t.id === id);
		if (!current || !current.completed) return;
		const nextShared = !current.isShared;

		this.tasks = this.tasks.map((t) => (t.id === id ? { ...t, isShared: nextShared } : t));

		if (this.supabaseConfigured) {
			const res = await apiJson<{ task: Task }>(`/api/tasks/${id}`, {
				method: 'PATCH',
				body: JSON.stringify({ isShared: nextShared })
			});

			if (!res.ok) {
				this.tasks = this.tasks.map((t) => (t.id === id ? current : t));
				this.storageError = res.error ?? 'Gagal mengubah status bagikan tugas.';
				return;
			}
		} else {
			this.persistLocal();
		}

		this.pushToast(
			nextShared ? 'Dibagikan ke teman' : 'Disembunyikan dari teman',
			current.title,
			nextShared ? 'success' : 'info'
		);
	}

	async uploadTaskProof(id: string, file: File): Promise<{ ok: boolean; error?: string }> {
		if (!this.supabaseConfigured) {
			return { ok: false, error: 'Layanan unggah bukti sedang tidak tersedia.' };
		}

		const formData = new FormData();
		formData.append('file', file);

		try {
			const res = await fetch(`/api/tasks/${id}/proof`, {
				method: 'POST',
				body: formData
			});
			const payload = (await res.json().catch(() => ({}))) as { proofImageUrl?: string; error?: string };
			if (!res.ok || !payload.proofImageUrl) {
				return { ok: false, error: payload.error || 'Gagal mengunggah bukti tugas.' };
			}

			this.tasks = this.tasks.map((t) =>
				t.id === id ? { ...t, proofImageUrl: payload.proofImageUrl } : t
			);
			this.pushToast('Bukti tugas diunggah', 'Temanmu kini dapat melihat screenshot hasil tugas ini.', 'success');
			return { ok: true };
		} catch {
			return { ok: false, error: 'Gagal terhubung ke server saat mengunggah gambar.' };
		}
	}

	async removeTaskProof(id: string): Promise<{ ok: boolean; error?: string }> {
		if (this.supabaseConfigured) {
			const res = await apiJson(`/api/tasks/${id}/proof`, { method: 'DELETE' });
			if (!res.ok) {
				return { ok: false, error: res.error || 'Gagal menghapus bukti tugas.' };
			}
		}

		this.tasks = this.tasks.map((t) => (t.id === id ? { ...t, proofImageUrl: null } : t));
		this.persistLocal();
		this.pushToast('Bukti dihapus', 'Screenshot bukti tugas telah dihapus.', 'info');
		return { ok: true };
	}

	async deleteTask(id: string) {
		const target = this.tasks.find((t) => t.id === id);
		if (!target) return;

		if (this.supabaseConfigured) {
			const res = await apiJson(`/api/tasks/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				this.storageError = res.error ?? 'Gagal menghapus tugas.';
				return;
			}
		}

		this.tasks = this.tasks.filter((t) => t.id !== id);
		this.persistLocal();
		this.pushToast('Tugas dihapus', target.title, 'warning');
	}

	async addScheduleItem(item: Omit<ScheduleItem, 'id'>): Promise<{ ok: boolean; error?: string }> {
		if (this.supabaseConfigured) {
			const res = await apiJson<{ item: ScheduleItem }>('/api/schedule', {
				method: 'POST',
				body: JSON.stringify(item)
			});

			if (!res.ok || !res.data?.item) {
				this.storageError = res.error ?? 'Gagal menyimpan jadwal baru.';
				return { ok: false, error: this.storageError };
			}

			this.scheduleItems = [...this.scheduleItems, res.data.item];
			this.pushToast('Jadwal ditambahkan', `${res.data.item.time} · ${res.data.item.activity}`, 'success');
			return { ok: true };
		}

		const newItem: ScheduleItem = {
			...item,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()
		};
		this.scheduleItems = [...this.scheduleItems, newItem];
		this.persistLocal();
		this.pushToast('Jadwal ditambahkan', `${newItem.time} · ${newItem.activity}`, 'success');
		return { ok: true };
	}

	async deleteScheduleItem(id: string) {
		const target = this.scheduleItems.find((s) => s.id === id);
		if (!target) return;

		if (this.supabaseConfigured) {
			const res = await apiJson(`/api/schedule/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				this.storageError = res.error ?? 'Gagal menghapus jadwal.';
				return;
			}
		}

		this.scheduleItems = this.scheduleItems.filter((s) => s.id !== id);
		this.persistLocal();
		this.pushToast('Kegiatan dihapus', target.activity, 'warning');
	}

	async addJournalEntry(entry: Omit<JournalEntry, 'id'>): Promise<{ ok: boolean; error?: string }> {
		if (this.supabaseConfigured) {
			const res = await apiJson<{ entry: JournalEntry }>('/api/journal', {
				method: 'POST',
				body: JSON.stringify(entry)
			});

			if (!res.ok || !res.data?.entry) {
				this.storageError = res.error ?? 'Gagal menyimpan catatan jurnal.';
				return { ok: false, error: this.storageError };
			}

			this.journalEntries = [res.data.entry, ...this.journalEntries];
			this.pushToast('Catatan jurnal disimpan', `Kondisi hari ini: ${res.data.entry.mood}`, 'success');
			return { ok: true };
		}

		const newEntry: JournalEntry = {
			...entry,
			id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()
		};
		this.journalEntries = [newEntry, ...this.journalEntries];
		this.persistLocal();
		this.pushToast('Catatan jurnal disimpan', `Kondisi hari ini: ${newEntry.mood}`, 'success');
		return { ok: true };
	}

	async deleteJournalEntry(id: string) {
		if (this.supabaseConfigured) {
			const res = await apiJson(`/api/journal/${id}`, { method: 'DELETE' });
			if (!res.ok) {
				this.storageError = res.error ?? 'Gagal menghapus catatan jurnal.';
				return;
			}
		}

		this.journalEntries = this.journalEntries.filter((e) => e.id !== id);
		this.persistLocal();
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
