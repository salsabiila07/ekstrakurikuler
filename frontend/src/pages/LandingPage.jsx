import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ClipboardCheck, Compass, GraduationCap, Languages, Monitor, Quote, Sparkles, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/shared/ThemeToggle.jsx';
import './landing-page.css';

const benefits = [
  { icon: Compass, title: 'Pilihan kegiatan', text: 'Temukan kegiatan yang sesuai dengan minat dan semangat siswa.' },
  { icon: CalendarDays, title: 'Jadwal lebih jelas', text: 'Informasi kegiatan tersusun agar siswa dan pembina mudah bersiap.' },
  { icon: ClipboardCheck, title: 'Perkembangan terpantau', text: 'Dukung proses belajar, kehadiran, dan perkembangan setiap siswa.' },
];

const extracurriculars = [
  { name: 'Tari', icon: Sparkles, tone: 'lilac', description: 'Mengekspresikan kreativitas lewat gerak dan seni.' },
  { name: 'Pramuka', icon: Compass, tone: 'sand', description: 'Belajar mandiri, bekerja sama, dan mencintai alam.' },
  { name: 'IT', icon: Monitor, tone: 'blue', description: 'Mengenal komputer dan keterampilan teknologi.' },
  { name: 'Bahasa Inggris', icon: Languages, tone: 'green', description: 'Berlatih kosakata dan percakapan bahasa Inggris.' },
  { name: 'BTQ', icon: BookOpen, tone: 'gold', description: 'Belajar membaca dan memahami Al-Qur’an.' },
];

const catalogMeta = {
  Tari: 'Seni',
  Pramuka: 'Kepemimpinan',
  IT: 'Teknologi',
  'Bahasa Inggris': 'Bahasa',
  BTQ: 'Keagamaan',
};

const catalogFilters = ['Semua', 'Seni', 'Kepemimpinan', 'Teknologi', 'Bahasa', 'Keagamaan'];
const weekDays = ['Semua', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const weeklySchedule = [
  { name: 'Tari', day: 'Senin', time: '15.00 - 16.30', location: 'Aula sekolah', tone: 'lilac' },
  { name: 'Pramuka', day: 'Selasa', time: '15.00 - 16.30', location: 'Lapangan sekolah', tone: 'sand' },
  { name: 'IT', day: 'Rabu', time: '15.00 - 16.30', location: 'Lab komputer', tone: 'blue' },
  { name: 'Bahasa Inggris', day: 'Kamis', time: '15.00 - 16.30', location: 'Ruang kelas 5', tone: 'green' },
  { name: 'BTQ', day: 'Jumat', time: '13.30 - 15.00', location: 'Ruang ibadah', tone: 'gold' },
];

const registrationSteps = [
  { icon: ClipboardCheck, title: 'Pilih kegiatan', text: 'Gunakan katalog untuk menemukan ekstrakurikuler yang paling sesuai.' },
  { icon: UsersRound, title: 'Isi data diri', text: 'Lengkapi nama siswa dan kelas agar pendaftaran dapat diproses.' },
  { icon: Check, title: 'Pantau status', text: 'Lihat persetujuan pendaftaran dan jadwal kegiatan dari sistem.' },
];

const schoolMapUrl = 'https://maps.app.goo.gl/UUvpxNghRTEfDDy49?g_st=aw';
const schoolMapEmbedUrl = 'https://www.google.com/maps?q=SD%20N%202%20Giriharjo&output=embed';
const heroPhotos = [
  { src: '/images/pramuka-hero.jpeg', alt: 'Kegiatan Pramuka SD N 2 Giriharjo' },
  { src: '/images/tari.jpg', alt: 'Kegiatan Tari SD N 2 Giriharjo' },
  { src: '/images/IT.jpg', alt: 'Kegiatan IT SD N 2 Giriharjo' },
  { src: '/images/BTQ.jpg', alt: 'Kegiatan BTQ SD N 2 Giriharjo' },
  { src: '/images/bhs ingg.jpg', alt: 'Kegiatan Bahasa Inggris SD N 2 Giriharjo' },
];
const landingStats = [
  { value: '5', label: 'Ekstrakurikuler', detail: 'kegiatan aktif', icon: Sparkles, tone: 'gold' },
  { value: '1', label: 'Pembina', detail: 'akun demo', icon: GraduationCap, tone: 'green' },
  { value: '1', label: 'Siswa', detail: 'akun demo', icon: UsersRound, tone: 'blue' },
];

function Brand() {
  return <Link className="landing-brand" to="/" aria-label="SIM Ekstrakurikuler SD N 2 Giriharjo — Beranda"><span className="landing-brand__mark"><GraduationCap size={22} /></span><span><strong>Manajemen Ekstrakurikuler</strong><small>SD N 2 Giriharjo</small></span></Link>;
}

function HeroVisual({ photoIndex, totalPhotos, onPrevious, onNext }) {
  return (
    <div className="landing-visual" aria-label="Ilustrasi kegiatan ekstrakurikuler sekolah">
      <div className="landing-visual__shape landing-visual__shape--one" />
      <div className="landing-visual__shape landing-visual__shape--two" />
      <div className="landing-visual__orbit landing-visual__orbit--one" />
      <div className="landing-visual__orbit landing-visual__orbit--two" />
      <div className="landing-visual__main-card">
        <div className="landing-visual__card-heading"><span className="landing-visual__icon"><BookOpen size={20} /></span><span className="landing-visual__dots" aria-hidden="true">•••</span></div>
        <p className="landing-visual__eyebrow">RUANG BERTUMBUH</p>
        <h2>Banyak cara<br />untuk berkembang.</h2>
        <div className="landing-visual__activity"><span className="landing-visual__activity-icon"><Compass size={18} /></span><span><strong>Pramuka</strong><small>Belajar bersama di luar kelas</small></span><span className="landing-visual__check"><Check size={14} /></span></div>
        <div className="landing-visual__activity"><span className="landing-visual__activity-icon landing-visual__activity-icon--green"><Sparkles size={18} /></span><span><strong>Tari</strong><small>Ruang untuk berekspresi</small></span><span className="landing-visual__check"><Check size={14} /></span></div>
      </div>
      <div className="landing-visual__note"><span className="landing-visual__note-icon"><UsersRound size={18} /></span><span><strong>Tumbuh bersama</strong><small>Setiap minat punya ruang</small></span></div>
      <div className="landing-visual__photo-controls" aria-label="Kontrol foto kegiatan">
        <button type="button" onClick={onPrevious} aria-label="Foto sebelumnya"><ArrowLeft size={15} /></button>
        <span aria-live="polite">{photoIndex + 1} / {totalPhotos}</span>
        <button type="button" onClick={onNext} aria-label="Foto berikutnya"><ArrowRight size={15} /></button>
      </div>
      <div className="landing-visual__star landing-visual__star--one" aria-hidden="true">✳</div>
      <div className="landing-visual__star landing-visual__star--two" aria-hidden="true">✳</div>
    </div>
  );
}

export default function LandingPage() {
  const [activePhoto, setActivePhoto] = useState(0);
  const [catalogFilter, setCatalogFilter] = useState('Semua');
  const [scheduleDay, setScheduleDay] = useState('Semua');
  const [activeRegistrationStep, setActiveRegistrationStep] = useState(0);

  const catalogItems = useMemo(() => extracurriculars.map((item) => ({ ...item, category: catalogMeta[item.name] })), []);
  const visibleCatalog = catalogFilter === 'Semua' ? catalogItems : catalogItems.filter((item) => item.category === catalogFilter);
  const visibleSchedule = scheduleDay === 'Semua' ? weeklySchedule : weeklySchedule.filter((item) => item.day === scheduleDay);
  const showPreviousPhoto = () => setActivePhoto((current) => (current - 1 + heroPhotos.length) % heroPhotos.length);
  const showNextPhoto = () => setActivePhoto((current) => (current + 1) % heroPhotos.length);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(showNextPhoto, 5200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const revealElements = document.querySelectorAll('.landing-scroll-reveal');

    if (!revealElements.length) return undefined;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    revealElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container landing-header__inner">
          <Brand />
          <nav className="landing-nav" aria-label="Navigasi utama">
            <a className="is-current" href="#beranda">Beranda</a>
            <a href="#ekstrakurikuler">Ekstrakurikuler</a>
            <a href="#tentang">Tentang</a>
            <a href="#fitur">Fitur</a>
          </nav>
          <div className="landing-header__actions"><ThemeToggle /><Link className="landing-login" to="/login">Masuk <ArrowRight size={16} /></Link></div>
        </div>
      </header>

      <main>
        <section className="landing-hero landing-container" id="beranda">
          <div className="landing-hero__photo-layer" aria-hidden="true"><img key={heroPhotos[activePhoto].src} src={heroPhotos[activePhoto].src} alt="" /></div>
          <div className="landing-hero__copy">
            <span className="landing-kicker"><span /> SISTEM KEGIATAN SEKOLAH</span>
            <h1>Kelola Kegiatan Ekstrakurikuler <em>Lebih Mudah</em></h1>
            <p className="landing-hero__lead">Ruang untuk menemukan minat, belajar hal baru, dan tumbuh bersama di SD N 2 Giriharjo.</p>
            <div className="landing-hero__actions">
              <Link className="landing-button landing-button--primary" to="/login">Masuk ke Sistem <ArrowRight size={17} /></Link>
              <a className="landing-button landing-button--secondary" href="#ekstrakurikuler">Lihat Ekstrakurikuler <ArrowDown size={16} /></a>
            </div>
            <div className="landing-hero__note"><span className="landing-hero__note-icon"><UsersRound size={16} /></span> Kegiatan positif, pengalaman berharga.</div>
          </div>
          <HeroVisual photoIndex={activePhoto} totalPhotos={heroPhotos.length} onPrevious={showPreviousPhoto} onNext={showNextPhoto} />
          <div className="landing-stats" aria-label="Ringkasan sistem">
            {landingStats.map(({ value, label, detail, icon: Icon, tone }) => <article className={`landing-stat-card landing-stat-card--${tone}`} key={label} tabIndex="0"><span className="landing-stat-card__icon"><Icon size={21} /></span><span><strong>{value}</strong><b>{label}</b><small>{detail}</small></span></article>)}
          </div>
        </section>

        <section className="landing-benefits landing-scroll-reveal" id="tentang">
          <div className="landing-container">
            <div className="landing-section-heading landing-fade-up">
              <span className="landing-kicker">BELAJAR DI LUAR KELAS</span>
              <h2>Setiap kegiatan punya cerita.</h2>
              <p>Kelola kegiatan sekolah dengan informasi yang mudah ditemukan dan digunakan.</p>
            </div>
            <div className="landing-benefit-grid landing-staggered-reveal">
              {benefits.map(({ icon: Icon, title, text }, index) => <article className="landing-benefit" key={title} tabIndex="0"><span className={`landing-benefit__icon landing-benefit__icon--${index}`}><Icon size={21} /></span><h3>{title}</h3><p>{text}</p></article>)}
            </div>
            <blockquote className="landing-testimonial landing-slide-up-fade-in">
              <span className="landing-testimonial__icon" aria-hidden="true"><Quote size={21} /></span>
              <div><p>“Wadah terbaik bagi siswa untuk mengeksplorasi bakat, kepemimpinan, dan kemandirian sejak dini.”</p><cite>— Kepala SD N 2 Giriharjo</cite></div>
            </blockquote>
          </div>
        </section>

        <section className="landing-extracurriculars landing-container landing-scroll-reveal" id="ekstrakurikuler">
          <div className="landing-section-heading landing-section-heading--row landing-fade-up">
            <div><span className="landing-kicker">PILIHAN KEGIATAN</span><h2>Temukan minatmu.</h2><p>Beragam kegiatan untuk belajar, berkarya, dan bertumbuh.</p></div>
            <Link className="landing-text-link" to="/login">Jelajahi bersama <ArrowRight size={17} /></Link>
          </div>
          <div className="landing-activity-grid landing-staggered-reveal">
            {extracurriculars.map(({ name, icon: Icon, tone, description }) => <article className="landing-activity" key={name} tabIndex="0"><span className={`landing-activity__icon landing-activity__icon--${tone}`}><Icon size={22} strokeWidth={1.8} /></span><h3>{name}</h3><p>{description}</p></article>)}
          </div>
        </section>

        <section className="landing-tools landing-scroll-reveal" id="fitur">
          <div className="landing-container">
            <div className="landing-section-heading landing-fade-up">
              <span className="landing-kicker">FITUR UNTUK KELUARGA SEKOLAH</span>
              <h2>Semua informasi dalam satu ruang.</h2>
              <p>Jelajahi pilihan kegiatan, lihat jadwal mingguan, dan pahami alur pendaftaran sebelum masuk ke sistem.</p>
            </div>
            <div className="landing-tools__grid landing-staggered-reveal">
              <article className="landing-tool-card landing-tool-card--catalog landing-slide-up-fade-in" tabIndex="0">
                <div className="landing-tool-card__heading"><span className="landing-tool-card__icon"><Compass size={20} /></span><div><span className="landing-tool-card__eyebrow">KATALOG EKSKUL</span><h3>Temukan kegiatan yang pas</h3></div></div>
                <div className="landing-filter-list" role="group" aria-label="Filter katalog ekstrakurikuler">
                  {catalogFilters.map((filter) => <button className={`landing-filter ${catalogFilter === filter ? 'is-active' : ''}`} key={filter} type="button" aria-pressed={catalogFilter === filter} onClick={() => setCatalogFilter(filter)}>{filter}</button>)}
                </div>
                <div className="landing-catalog-list landing-staggered-reveal" aria-live="polite">
                  {visibleCatalog.map(({ name, category, description, tone }) => <div className={`landing-catalog-item landing-catalog-item--${tone}`} key={name}><span className="landing-catalog-item__dot" /><span><strong>{name}</strong><small>{category} · {description}</small></span><ArrowRight size={15} /></div>)}
                </div>
                <Link className="landing-inline-link" to="/login">Buka katalog lengkap <ArrowRight size={15} /></Link>
              </article>

              <article className="landing-tool-card landing-tool-card--schedule landing-slide-up-fade-in" tabIndex="0">
                <div className="landing-tool-card__heading"><span className="landing-tool-card__icon landing-tool-card__icon--blue"><CalendarDays size={20} /></span><div><span className="landing-tool-card__eyebrow">JADWAL MINGGUAN</span><h3>Rencanakan waktu belajar</h3></div></div>
                <div className="landing-filter-list" role="group" aria-label="Filter hari jadwal mingguan">
                  {weekDays.map((day) => <button className={`landing-filter ${scheduleDay === day ? 'is-active' : ''}`} key={day} type="button" aria-pressed={scheduleDay === day} onClick={() => setScheduleDay(day)}>{day}</button>)}
                </div>
                <div className="landing-schedule-list landing-staggered-reveal" aria-live="polite">
                  {visibleSchedule.map(({ name, day, time, location, tone }) => <div className="landing-schedule-row" key={name}><span className={`landing-schedule-row__day landing-schedule-row__day--${tone}`}>{day.slice(0, 3)}</span><span><strong>{name}</strong><small>{time} · {location}</small></span><Check size={16} /></div>)}
                </div>
                <Link className="landing-inline-link" to="/login">Lihat jadwal lengkap <ArrowRight size={15} /></Link>
              </article>
            </div>
          </div>
        </section>

        <section className="landing-registration landing-scroll-reveal">
          <div className="landing-container landing-registration__grid">
            <div className="landing-section-heading landing-fade-up"><span className="landing-kicker">ALUR PENDAFTARAN</span><h2>Mulai dengan langkah sederhana.</h2><p>Ikuti tiga langkah singkat untuk mendaftarkan minatmu dan menunggu konfirmasi pembina.</p><Link className="landing-button landing-button--primary" to="/login">Mulai mendaftar <ArrowRight size={17} /></Link></div>
            <div className="landing-registration__panel landing-slide-up-fade-in"><div className="landing-registration__steps landing-staggered-reveal" role="group" aria-label="Langkah pendaftaran">{registrationSteps.map(({ icon: Icon, title }, index) => <button className={`landing-registration__step ${activeRegistrationStep === index ? 'is-active' : ''}`} key={title} type="button" aria-pressed={activeRegistrationStep === index} onClick={() => setActiveRegistrationStep(index)}><span className="landing-registration__number">{String(index + 1).padStart(2, '0')}</span><Icon size={18} /><span>{title}</span></button>)}</div><div className="landing-registration__detail landing-fade-up" aria-live="polite"><span className="landing-registration__detail-icon"><Sparkles size={20} /></span><div><strong>{registrationSteps[activeRegistrationStep].title}</strong><p>{registrationSteps[activeRegistrationStep].text}</p></div></div></div>
          </div>
        </section>

        <section className="landing-location landing-scroll-reveal">
          <div className="landing-container landing-location__grid">
            <div className="landing-section-heading landing-fade-up"><span className="landing-kicker">LOKASI SEKOLAH</span><h2>Temukan kami dengan mudah.</h2><p>Kunjungi SD N 2 Giriharjo untuk mengenal ruang belajar dan kegiatan ekstrakurikuler lebih dekat.</p><a className="landing-button landing-button--secondary" href={schoolMapUrl} target="_blank" rel="noreferrer">Buka di Google Maps <ArrowRight size={17} /></a></div>
            <div className="landing-map-card landing-slide-up-fade-in"><iframe title="Peta lokasi SD N 2 Giriharjo" src={schoolMapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a className="landing-map-card__fallback" href={schoolMapUrl} target="_blank" rel="noreferrer">Buka lokasi asli di Google Maps <ArrowRight size={14} /></a></div>
          </div>
        </section>

        <section className="landing-cta landing-scroll-reveal">
          <div className="landing-container landing-cta__inner"><div><span className="landing-kicker">MARI BERTUMBUH BERSAMA</span><h2>Mulai perjalanan seru di sekolah.</h2><p>Masuk ke sistem untuk melihat informasi kegiatan ekstrakurikuler.</p></div><Link className="landing-button landing-button--light" to="/login">Masuk ke Sistem <ArrowRight size={17} /></Link></div>
        </section>
      </main>

      <footer className="landing-footer"><div className="landing-container landing-footer__inner"><Brand /><p>Ruang tumbuh dan berkarya bagi siswa SD N 2 Giriharjo.</p><span>© SD N 2 Giriharjo</span></div></footer>
    </div>
  );
}
