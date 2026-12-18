import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input, Modal } from '../components/ui/index.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import ThemeToggle from '../components/shared/ThemeToggle.jsx';
import { roleHome } from '../routes/RequireAuth.jsx';
import { authService } from '../services/authService.js';
import './login-page.css';

const demoAccounts = [
  ['Admin', 'admin', 'admin123'],
  ['Pembina', 'pembina', 'pembina123'],
  ['Siswa', 'siswa', 'siswa123'],
  ['Kepala sekolah', 'kepala', 'kepala123'],
];

export default function LoginPage() {
  const { user: signedInUser, login, completeLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [pendingUser, setPendingUser] = useState(null);
  const [errors, setErrors] = useState({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [authMode, setAuthMode] = useState('signin');
  const [signupName, setSignupName] = useState('');
  const [signupIdentifier, setSignupIdentifier] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmation, setSignupConfirmation] = useState('');
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [signupShowConfirmation, setSignupShowConfirmation] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupErrors, setSignupErrors] = useState({});

  useEffect(() => {
    if (signedInUser && status?.phase !== 'success') navigate(roleHome[signedInUser.role] || '/', { replace: true });
  }, [navigate, signedInUser, status]);

  useEffect(() => {
    if (status?.phase !== 'success') return undefined;
    const rolePath = roleHome[status.userRole] || '/';
    const requestedPath = location.state?.from;
    const destination = requestedPath?.startsWith(`/${status.userRole}/`) ? requestedPath : rolePath;
    const timeout = window.setTimeout(() => {
      if (pendingUser) completeLogin(pendingUser);
      navigate(destination, { replace: true });
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [completeLogin, location.state?.from, navigate, pendingUser, status]);

  async function handleSubmit(event) {
    event.preventDefault();
    const missingCredentials = !username.trim() || !password;
    setErrors({});
    setMessage('');
    if (missingCredentials) {
      setStatus({ phase: 'error' });
      setMessage('Wajib mengisi data.');
      return;
    }

    setLoading(true);
    setStatus({ phase: 'loading' });
    try {
      const user = await login({ username: username.trim(), password });
      setPendingUser(user);
      setStatus({ phase: 'success', userRole: user.role });
      setMessage('Berhasil masuk. Mengalihkan ke ruang Anda…');
    } catch (error) {
      setStatus({ phase: 'error' });
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function openForgotPassword() {
    setShowForgotPassword(true);
    setForgotMessage('');
    setForgotError('');
  }

  function closeForgotPassword() {
    setShowForgotPassword(false);
    setForgotMessage('');
    setForgotError('');
  }

  async function handleForgotSubmit(event) {
    event.preventDefault();
    const identifier = forgotIdentifier.trim();
    setForgotMessage('');
    setForgotError('');
    if (!identifier) {
      setForgotError('Nama pengguna atau email wajib diisi.');
      return;
    }

    setForgotLoading(true);
    try {
      const result = await authService.requestPasswordReset(identifier);
      setForgotMessage(result?.message || 'Jika akun terdaftar, instruksi reset akan dikirim.');
    } catch (error) {
      setForgotError(error.message);
    } finally {
      setForgotLoading(false);
    }
  }

  function switchAuthMode(mode) {
    setAuthMode(mode);
    setMessage('');
    setStatus('idle');
    setErrors({});
    setSignupErrors({});
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (signupName.trim().length < 2 || signupName.trim().length > 80) nextErrors.name = 'Nama harus berisi 2–80 karakter.';
    if (signupIdentifier.trim().length < 3) nextErrors.username = 'Username atau email minimal 3 karakter.';
    if (signupPassword.length < 8) nextErrors.password = 'Kata sandi minimal 8 karakter.';
    if (signupPassword !== signupConfirmation) nextErrors.passwordConfirmation = 'Konfirmasi kata sandi tidak sama.';
    setSignupErrors(nextErrors);
    setMessage('');
    if (Object.keys(nextErrors).length) return;

    setSignupLoading(true);
    try {
      const result = await authService.signup({
        name: signupName.trim(),
        username: signupIdentifier.trim(),
        password: signupPassword,
        passwordConfirmation: signupConfirmation,
      });
      setUsername(result?.username || signupIdentifier.trim());
      setPassword('');
      setSignupPassword('');
      setSignupConfirmation('');
      setAuthMode('signin');
      setStatus({ phase: 'notice' });
      setMessage('Akun berhasil dibuat. Silakan masuk.');
    } catch (error) {
      setSignupErrors({ username: error.message });
    } finally {
      setSignupLoading(false);
    }
  }

  return (
    <main className={`login-page ${authMode === 'signup' ? 'login-page--signup' : ''}`}>
      <section className="login-brand-panel" aria-label="Informasi sekolah">
        <Link className="login-back" to="/" aria-label="Kembali ke beranda"><ArrowLeft size={17} /> Beranda</Link>
        <div className="login-brand-panel__content">
          <div className="login-brand-mark"><GraduationCap size={27} /></div>
          <span className="login-eyebrow">SD N 2 GIRIHARJO</span>
          <h1>Ruang untuk<br /><em>tumbuh bersama.</em></h1>
          <p>Kelola kegiatan, temukan minat, dan dukung perkembangan siswa dalam satu tempat.</p>
          <div className="login-brand-art" aria-hidden="true">
            <div className="login-brand-art__circle login-brand-art__circle--back" />
            <div className="login-brand-art__circle login-brand-art__circle--front" />
            <div className="login-brand-art__card"><Sparkles size={20} /><span>Belajar hal baru,<br />setiap hari.</span></div>
            <div className="login-brand-art__seal"><ShieldCheck size={22} /></div>
          </div>
        </div>
        <small className="login-brand-panel__footer">Sistem Informasi Ekstrakurikuler</small>
      </section>

      <section className="login-form-panel">
        <div className="login-form-panel__toolbar"><ThemeToggle /></div>
        <div className="login-card">
          <Link className="login-mobile-brand" to="/"><GraduationCap size={21} /> SIM Ekskul</Link>
          <span className="login-eyebrow">{authMode === 'signin' ? 'SELAMAT DATANG' : 'MULAI BERSAMA KAMI'}</span>
          <h2>{authMode === 'signin' ? 'Masuk ke sistem' : 'Buat akun siswa'}</h2>
          <p className="login-card__intro">{authMode === 'signin' ? 'Gunakan akun Anda untuk melanjutkan.' : 'Daftarkan akun untuk menemukan kegiatan yang sesuai minat Anda.'}</p>

          {message && <div className={`login-feedback login-feedback--${['success', 'notice'].includes(status?.phase) ? 'success' : 'error'}`} role={['success', 'notice'].includes(status?.phase) ? 'status' : 'alert'}>{message}</div>}

          {authMode === 'signin' && <>
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <Input label="Nama pengguna atau email" name="username" autoComplete="username" placeholder="Masukkan nama pengguna" value={username} onChange={(event) => { setUsername(event.target.value); setErrors((current) => ({ ...current, username: '' })); }} error={errors.username} required />
            <div className="login-password-field">
              <Input label="Kata sandi" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan kata sandi" value={password} onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: '' })); }} error={errors.password} required />
              <button className="login-password-toggle" type="button" aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <Button className="login-submit" type="submit" loading={loading} disabled={loading}>{loading ? 'Memeriksa akun…' : <>Masuk <ArrowRight size={17} /></>}</Button>
          </form>

          <button className="login-forgot-link" type="button" onClick={openForgotPassword}>Lupa kata sandi?</button>
          </>}
          {authMode === 'signup' && <form className="login-form login-signup-form" onSubmit={handleSignupSubmit} noValidate>
            <Input label="Nama lengkap" name="signup-name" autoComplete="name" placeholder="Masukkan nama lengkap" value={signupName} onChange={(event) => { setSignupName(event.target.value); setSignupErrors((current) => ({ ...current, name: '' })); }} error={signupErrors.name} required />
            <Input label="Username atau email" name="signup-username" autoComplete="username" placeholder="nama atau email sekolah" value={signupIdentifier} onChange={(event) => { setSignupIdentifier(event.target.value); setSignupErrors((current) => ({ ...current, username: '' })); }} error={signupErrors.username} required />
            <div className="login-password-field">
              <Input label="Kata sandi" name="signup-password" type={signupShowPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Minimal 8 karakter" value={signupPassword} onChange={(event) => { setSignupPassword(event.target.value); setSignupErrors((current) => ({ ...current, password: '' })); }} error={signupErrors.password} required />
              <button className="login-password-toggle" type="button" aria-label={signupShowPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={signupShowPassword} onClick={() => setSignupShowPassword((visible) => !visible)}>{signupShowPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <div className="login-password-field">
              <Input label="Konfirmasi kata sandi" name="signup-password-confirmation" type={signupShowConfirmation ? 'text' : 'password'} autoComplete="new-password" placeholder="Ulangi kata sandi" value={signupConfirmation} onChange={(event) => { setSignupConfirmation(event.target.value); setSignupErrors((current) => ({ ...current, passwordConfirmation: '' })); }} error={signupErrors.passwordConfirmation} required />
              <button className="login-password-toggle" type="button" aria-label={signupShowConfirmation ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'} aria-pressed={signupShowConfirmation} onClick={() => setSignupShowConfirmation((visible) => !visible)}>{signupShowConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <Button className="login-submit" type="submit" loading={signupLoading} disabled={signupLoading}>{signupLoading ? 'Membuat akun…' : <>Daftar <ArrowRight size={17} /></>}</Button>
          </form>}

          {false && <div className="login-forgot-panel">
            <div className="login-forgot-panel__heading"><strong>Reset kata sandi</strong><button className="login-forgot-panel__close" type="button" onClick={closeForgotPassword} aria-label="Tutup reset kata sandi"><X size={16} /></button></div>
            <p>Masukkan nama pengguna atau email. Jika akun terdaftar, instruksi reset akan dikirim.</p>
            <form className="login-forgot-form" onSubmit={handleForgotSubmit} noValidate>
              <Input label="Nama pengguna atau email" name="forgot-identifier" autoComplete="username" placeholder="nama atau email sekolah" value={forgotIdentifier} onChange={(event) => { setForgotIdentifier(event.target.value); setForgotError(''); }} error={forgotError} required />
              <Button className="login-forgot-submit" type="submit" loading={forgotLoading} disabled={forgotLoading}>{forgotLoading ? 'Mengirimâ€¦' : 'Kirim permintaan reset'}</Button>
            </form>
            {forgotMessage && <div className="login-forgot-feedback login-forgot-feedback--success" role="status">{forgotMessage}</div>}
            <button className="login-forgot-back" type="button" onClick={closeForgotPassword}>Kembali ke login</button>
          </div>}

          {authMode === 'signin' && import.meta.env.DEV && <details className="login-demo"><summary>Akun demo untuk pengembangan</summary><div className="login-demo__list">{demoAccounts.map(([role, account, demoPassword]) => <p key={account}><strong>{role}</strong><span>{account} / {demoPassword}</span></p>)}</div></details>}
          <p className="login-card__privacy">Akses sistem hanya untuk warga sekolah yang memiliki akun.</p>
          <div className="login-mode-switch">
            <span>{authMode === 'signin' ? 'Belum punya akun?' : 'Sudah punya akun?'}</span>
            <button type="button" onClick={() => switchAuthMode(authMode === 'signin' ? 'signup' : 'signin')}>{authMode === 'signin' ? 'Buat akun' : 'Masuk ke akun'}</button>
          </div>
          {location.state?.from && <span className="login-redirect-note">Silakan masuk untuk melanjutkan.</span>}
        </div>
        <Link className="login-mobile-back" to="/"><ArrowLeft size={15} /> Kembali ke beranda</Link>
      </section>
      <Modal open={showForgotPassword} onClose={closeForgotPassword} title="Reset kata sandi" className="login-forgot-modal">
        <p className="login-forgot-modal__intro">Masukkan nama pengguna atau email. Jika akun terdaftar, instruksi reset akan dikirim.</p>
        <form className="login-forgot-form" onSubmit={handleForgotSubmit} noValidate>
          <Input label="Nama pengguna atau email" name="forgot-identifier" autoComplete="username" placeholder="nama atau email sekolah" value={forgotIdentifier} onChange={(event) => { setForgotIdentifier(event.target.value); setForgotError(''); }} error={forgotError} required />
          {forgotMessage && <div className="login-forgot-feedback login-forgot-feedback--success" role="status">{forgotMessage}</div>}
          <div className="login-forgot-modal__actions">
            <Button variant="outline" type="button" onClick={closeForgotPassword}>Batal</Button>
            <Button type="submit" loading={forgotLoading} disabled={forgotLoading}>{forgotLoading ? 'Mengirim…' : 'Kirim permintaan'}</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
