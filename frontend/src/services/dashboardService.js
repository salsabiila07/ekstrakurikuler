import { apiRequest } from './apiClient.js';
import { extracurricularService } from './extracurricularService.js';
import { registrationService } from './registrationService.js';

function addDaysToToday(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function registrationMonths(registrations) {
  const today = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'UTC' }).format(date),
      value: 0,
    };
  });
  const counts = new Map(months.map((month) => [month.key, month]));

  for (const registration of registrations) {
    const date = new Date(registration.registrationDate);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    const month = counts.get(key);
    if (month) month.value += 1;
  }

  return months.map(({ label, value }) => ({ label, value }));
}

const overview = {
  stats: [
    { key: 'activities', label: 'Ekstrakurikuler', value: 5, detail: 'Pilihan kegiatan' },
    { key: 'coaches', label: 'Pembina', value: 5, detail: 'Pembina aktif' },
    { key: 'applicants', label: 'Pendaftar', value: 1, detail: 'Total pendaftar' },
    { key: 'active', label: 'Kegiatan aktif', value: 5, detail: 'Berjalan saat ini' },
  ],
  schedules: [
    { id: 'schedule-1', name: 'Pramuka', date: addDaysToToday(1), time: '14.00–15.30', location: 'Lapangan sekolah', coach: 'Pembina Pramuka' },
    { id: 'schedule-2', name: 'Tari', date: addDaysToToday(5), time: '13.30–15.00', location: 'Ruang kesenian', coach: 'Pembina Tari' },
  ],
  activity: [
    { id: 'activity-1', title: 'Pendaftaran siswa baru diterima', detail: 'Pendaftaran Ekstrakurikuler · Pramuka', time: 'Hari ini, 09.20', tone: 'success' },
    { id: 'activity-2', title: 'Jadwal kegiatan diperbarui', detail: 'Ekstrakurikuler · Tari', time: 'Hari ini, 08.45', tone: 'info' },
    { id: 'activity-3', title: 'Absensi kegiatan telah dicatat', detail: 'Ekstrakurikuler · Tari', time: 'Kemarin, 15.10', tone: 'neutral' },
    { id: 'activity-4', title: 'Penilaian perkembangan ditambahkan', detail: 'Ekstrakurikuler · BTQ', time: 'Kemarin, 13.35', tone: 'neutral' },
  ],
};

export const dashboardService = {
  async getOverview() {
    const [registrations, activities] = await Promise.all([
      registrationService.getAll(),
      extracurricularService.getAll(),
    ]);
    const acceptedRegistrations = registrations.filter((registration) => registration.status === 'accepted');
    const stats = overview.stats.map((item) => {
      if (item.key === 'activities') return { ...item, value: activities.length, detail: 'Kegiatan tersedia' };
      if (item.key === 'applicants') return { ...item, value: registrations.length, detail: 'Total pengajuan pendaftaran' };
      if (item.key === 'active') return { ...item, value: activities.filter((activity) => activity.status === 'active').length, detail: 'Berjalan saat ini' };
      return item;
    });

    return {
      ...overview,
      stats,
      registrations: registrationMonths(registrations),
      participants: activities.map((activity) => ({
        name: activity.name,
        value: acceptedRegistrations.filter((registration) => registration.extracurricularId === activity.id).length,
      })),
    };
  },

  getRoleOverview() {
    return apiRequest('/dashboard/mine');
  },
};

