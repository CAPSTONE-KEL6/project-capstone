import { useEffect, useState } from 'react';
import { ArrowLeft, SignIn, SignOut } from '@phosphor-icons/react';
import { Alert, Button, Container, ScrollReveal, Section, TextField } from '../../design-system/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import styles from './StaffLoginPage.module.css';

const CRM_URL = import.meta.env.DEV ? 'http://localhost:3000/#crm' : '/#crm';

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

  useEffect(() => {
    let active = true;
    api('/api/me')
      .then((me) => {
        if (active) setUser(me);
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
      setUser(me);
      setPassword('');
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

            {user ? (
              <div className={styles.session}>
                <Alert tone="success">
                  Anda masuk sebagai <strong>{user.nama}</strong> ({user.email}).
                </Alert>
                <div className={styles.actions}>
                  <Button href={CRM_URL} leadingIcon={<SignIn />}>
                    Buka CRM
                  </Button>
                  <Button variant="secondary" type="button" onClick={handleLogout} leadingIcon={<SignOut />}>
                    Keluar
                  </Button>
                </div>
              </div>
            ) : (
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
                    Masuk
                  </Button>
                  <Button variant="secondary" to="/" leadingIcon={<ArrowLeft />}>
                    Kembali ke Beranda
                  </Button>
                </div>
              </form>
            )}
          </ScrollReveal>
        </Container>
      </Section>
    </PublicLayout>
  );
}
