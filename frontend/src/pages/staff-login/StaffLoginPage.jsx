import { useEffect, useState } from 'react';
import { ArrowLeft, SignIn, SignOut } from '@phosphor-icons/react';
import { Alert, Button, Container, ScrollReveal, Section, TextField } from '../../design-system/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import styles from './StaffLoginPage.module.css';

const STAFF_BASE = import.meta.env.DEV ? 'http://localhost:3000' : '';
const ROLE_LABELS = { admin: 'Owner', manajer: 'Manajer', pic: 'PIC' };
const staffUrl = (path) => `${STAFF_BASE}${path}`;

async function api(path, options = {}) {
  const headers = { 'X-Requested-With': 'fetch' };
  let body;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const response = await fetch(path, { method: options.method || 'GET', headers, body, credentials: 'include' });
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) throw new Error(data.error || 'Terjadi kesalahan.');
  return data;
}

export function StaffLoginPage() {
  useDocumentTitle('Login Staf | PT Indo Buana Berkah');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [staffPath, setStaffPath] = useState('');

  useEffect(() => {
    let active = true;
    api('/api/me')
      .then((me) => {
        if (!active) return;
        setUser(me);
        return api('/api/staff-path').then((s) => {
          if (active) setStaffPath(s.path);
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await api('/api/login', { method: 'POST', body: { email, password } });
      const me = await api('/api/me');
      const s = await api('/api/staff-path');
      setUser(me);
      setStaffPath(s.path);
      setPassword('');
      window.location.replace(staffUrl(s.path));
    } catch (err) {
      setError(err.message || 'Gagal masuk.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await api('/api/logout', { method: 'POST' });
    } catch {
      // sesi lokal tetap dibersihkan agar pengguna bisa masuk ulang
    }
    setUser(null);
    setStaffPath('');
    setPassword('');
  }

  return (
    <PublicLayout>
      <Section tone="paper" labelledBy="judul-login-staf">
        <Container width="narrow">
          <ScrollReveal className={styles.panel}>
            <p className={styles.eyebrow}>Akses staf</p>
            <h1 id="judul-login-staf" className={styles.title}>
              Login Staf
            </h1>
            <p className={styles.text}>
              Masuk untuk mengelola inquiry dan prospek melalui CRM PT Indo Buana Berkah.
            </p>

            {user && (
              <div className={styles.session}>
                <Alert tone="success">
                  Anda masuk sebagai <strong>{user.nama}</strong> ({user.email}).
                </Alert>
                <div className={styles.actions}>
                  {staffPath && (
                    <Button
                      type="button"
                      leadingIcon={<SignIn />}
                      onClick={() => window.location.replace(staffUrl(staffPath))}
                    >
                      Buka halaman {ROLE_LABELS[user.peran] || user.peran}
                    </Button>
                  )}
                  <Button variant="secondary" type="button" onClick={handleLogout} leadingIcon={<SignOut />}>
                    Keluar
                  </Button>
                </div>
              </div>
            )}
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              {error && <Alert tone="danger">{error}</Alert>}
              <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <TextField
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <div className={styles.actions}>
                <Button type="submit" isLoading={isSubmitting}>
                  {user ? 'Masuk sebagai akun lain' : 'Masuk'}
                </Button>
                <Button variant="secondary" to="/" leadingIcon={<ArrowLeft />}>
                  Kembali ke Beranda
                </Button>
              </div>
            </form>
          </ScrollReveal>
        </Container>
      </Section>
    </PublicLayout>
  );
}
