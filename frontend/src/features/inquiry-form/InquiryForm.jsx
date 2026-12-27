import { useCallback, useEffect, useRef, useState } from 'react';
import { PaperPlaneTilt } from '@phosphor-icons/react';
import { useLocation } from 'react-router';
import { Alert, Button, Checkbox, DateField, FileField, Select, Textarea, TextField, TextLink } from '../../design-system/index.js';
import {
  budgetOptions,
  institutionTypeOptions,
  startTargetOptions,
  toOptions,
} from '../../content/inquiryOptions.js';
import { pagePaths } from '../../content/siteNavigation.js';
import { InquirySuccess } from './InquirySuccess.jsx';
import { submitInquiry } from './submitInquiry.js';
import {
  ATTACHMENT_ACCEPT,
  formatShortDate,
  INQUIRY_LIMITS,
  todayInJakarta,
  validateAttachment,
  validateInquiryForm,
} from './validateInquiryForm.js';
import styles from './InquiryForm.module.css';

const EMPTY_VALUES = {
  nama: '',
  email: '',
  telepon: '',
  instansi: '',
  jenis: '',
  kategori: '',
  target: '',
  volume: '',
  anggaran: '',
  keterangan: '',
  jadwal: '',
  persetujuan: false,
  website: '',
  captcha: '',
};

/**
 * Formulir inquiry B2B (FR-04). Validasi muncul setelah tombol kirim ditekan, lalu diperbarui saat
 * pengunjung memperbaiki isian. Kategori bisa terisi otomatis dari tombol "Ajukan" di halaman produk
 * atau layanan (state navigasi `inquiryCategory`).
 */
export function InquiryForm() {
  const location = useLocation();
  const preselectedCategory = location.state?.inquiryCategory ?? '';
  const formRef = useRef(null);
  const [values, setValues] = useState({ ...EMPTY_VALUES, kategori: preselectedCategory });
  const [attachment, setAttachment] = useState(null);
  const [errors, setErrors] = useState({});
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [optionsError, setOptionsError] = useState('');
  const [captcha, setCaptcha] = useState({ id: '', svg: '' });
  const [captchaError, setCaptchaError] = useState('');

  const loadCaptcha = useCallback(async () => {
    setCaptchaError('');
    try {
      const response = await fetch('/api/captcha', { headers: { Accept: 'application/json' } });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.id || !body?.svg) throw new Error('Kode keamanan belum tersedia.');
      setCaptcha({ id: body.id, svg: body.svg });
      setValues((currentValues) => ({ ...currentValues, captcha: '' }));
    } catch {
      setCaptcha({ id: '', svg: '' });
      setCaptchaError('Kode keamanan belum dapat dimuat. Muat ulang halaman atau coba lagi nanti.');
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  useEffect(() => {
    let active = true;
    fetch('/api/options', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        const body = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(body?.kategori)) {
          throw new Error('Daftar kategori belum tersedia.');
        }
        if (active) {
          setCategoryOptions(toOptions(body.kategori));
          setOptionsError('');
        }
      })
      .catch(() => {
        if (active) {
          setOptionsError('Daftar kategori layanan belum dapat dimuat. Muat ulang halaman atau coba lagi nanti.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (preselectedCategory) {
      setValues((currentValues) => ({ ...currentValues, kategori: preselectedCategory }));
    }
  }, [preselectedCategory, location.key]);

  function updateValues(nextValues, nextAttachment = attachment) {
    setValues(nextValues);
    if (hasTriedSubmit) {
      setErrors(validateInquiryForm(nextValues, nextAttachment));
    }
  }

  function bindField(field) {
    return {
      name: field,
      value: values[field],
      error: errors[field],
      onChange: (event) => updateValues({ ...values, [field]: event.target.value }),
    };
  }

  function changeAttachment(file) {
    setAttachment(file);
    const attachmentError = validateAttachment(file);
    setErrors((currentErrors) =>
      hasTriedSubmit
        ? validateInquiryForm(values, file)
        : { ...currentErrors, lampiran: attachmentError },
    );
  }

  async function sendInquiry(event) {
    event.preventDefault();
    setHasTriedSubmit(true);
    setServerError('');

    const validationErrors = validateInquiryForm(values, attachment);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      window.requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    if (optionsError || categoryOptions.length === 0) {
      setServerError(optionsError || 'Daftar kategori layanan belum tersedia.');
      return;
    }
    if (captchaError || !captcha.id) {
      setServerError(captchaError || 'Kode keamanan belum tersedia.');
      return;
    }

    setIsSubmitting(true);
    try {
      setSubmittedTicket({ ...(await submitInquiry(values, attachment, captcha)), email: values.email.trim() });
    } catch (error) {
      setServerError(error.message);
      loadCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  }

  function startNewInquiry() {
    setValues(EMPTY_VALUES);
    setAttachment(null);
    setErrors({});
    setHasTriedSubmit(false);
    setSubmittedTicket(null);
    loadCaptcha();
  }

  if (submittedTicket) {
    return <InquirySuccess ticket={submittedTicket} onStartNewInquiry={startNewInquiry} />;
  }

  return (
    <form ref={formRef} className={styles.form} onSubmit={sendInquiry} noValidate>
      <fieldset className={styles.group} disabled={isSubmitting}>
        <legend className={styles.legend}>Data Anda</legend>
        <TextField
          label="Nama lengkap"
          autoComplete="name"
          maxLength={INQUIRY_LIMITS.nameMaxLength}
          {...bindField('nama')}
        />
        <TextField
          label="Email kantor"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nama@instansi.co.id"
          maxLength={INQUIRY_LIMITS.emailMaxLength}
          {...bindField('email')}
        />
        <TextField
          label="Nomor telepon / WhatsApp"
          isOptional
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="0812 3456 7890"
          maxLength={INQUIRY_LIMITS.phoneMaxLength}
          {...bindField('telepon')}
        />
        <TextField
          label="Nama instansi"
          autoComplete="organization"
          maxLength={INQUIRY_LIMITS.institutionMaxLength}
          {...bindField('instansi')}
        />
        <Select
          label="Jenis instansi"
          placeholder="Pilih jenis instansi"
          options={institutionTypeOptions}
          className={styles.fullWidth}
          {...bindField('jenis')}
        />
        <div className={styles.captchaField}>
          <TextField
            label="Kode keamanan"
            autoComplete="off"
            maxLength={8}
            placeholder="Ketik 4 karakter"
            {...bindField('captcha')}
          />
          <div className={styles.captchaBox}>
            {captcha.svg ? (
              <img src={captcha.svg} alt="Kode keamanan" width="176" height="56" />
            ) : (
              <span className={styles.captchaPlaceholder}>Kode belum tersedia</span>
            )}
            <Button variant="secondary" size="sm" onClick={loadCaptcha} disabled={isSubmitting}>
              Ganti kode
            </Button>
          </div>
        </div>
      </fieldset>

      <fieldset className={styles.group} disabled={isSubmitting}>
        <legend className={styles.legend}>Kebutuhan</legend>
        <Select
          label="Kategori"
          placeholder="Pilih kategori"
          options={categoryOptions}
          className={styles.fullWidth}
          {...bindField('kategori')}
        />
        <Select
          label="Target mulai"
          placeholder="Pilih target waktu"
          options={startTargetOptions}
          {...bindField('target')}
        />
        <TextField
          label="Jumlah / volume kebutuhan"
          isOptional
          type="number"
          inputMode="numeric"
          min="0"
          max={INQUIRY_LIMITS.volumeMax}
          step="1"
          hint="Misalnya jumlah kartu atau chip yang dibutuhkan."
          {...bindField('volume')}
        />
        <Select
          label="Perkiraan anggaran"
          isOptional
          placeholder="Belum ditentukan"
          options={budgetOptions}
          {...bindField('anggaran')}
        />
        <Textarea
          label="Keterangan kebutuhan"
          hint="Sebutkan jenis barang atau layanan, jumlah, lokasi, dan target waktunya."
          maxLength={INQUIRY_LIMITS.descriptionMaxLength}
          className={styles.fullWidth}
          {...bindField('keterangan')}
        />
        <FileField
          label="Lampiran KAK/TOR"
          isOptional
          hint={`PDF atau DOCX, maksimal ${INQUIRY_LIMITS.attachmentMaxMegabytes} MB.`}
          accept={ATTACHMENT_ACCEPT}
          file={attachment}
          onFileChange={changeAttachment}
          error={errors.lampiran}
        />
        <DateField
          label="Jadwal konsultasi"
          isOptional
          name="jadwal"
          value={values.jadwal}
          error={errors.jadwal}
          min={todayInJakarta()}
          onValueChange={(date) => updateValues({ ...values, jadwal: formatShortDate(date) })}
        />
      </fieldset>

      {/* Honeypot anti-bot: tidak terlihat dan tidak terbaca pembaca layar; manusia tidak mengisinya. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="inquiry-website">Website</label>
        <input
          id="inquiry-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => setValues({ ...values, website: event.target.value })}
        />
      </div>

      <Checkbox
        name="persetujuan"
        checked={values.persetujuan}
        disabled={isSubmitting}
        error={errors.persetujuan}
        onChange={(event) => updateValues({ ...values, persetujuan: event.target.checked })}
      >
        Saya setuju data di formulir ini dipakai PT Indo Buana Berkah untuk menindaklanjuti kebutuhan saya,
        sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
      </Checkbox>
      {/* Tab baru agar isian formulir tidak hilang; di luar label sesuai aturan Checkbox. */}
      <p className={styles.privacyNote}>
        Baca{' '}
        <TextLink href={pagePaths.privacy} isExternal>
          Kebijakan Privasi
        </TextLink>
        .
      </p>

      {optionsError && <Alert tone="danger">{optionsError}</Alert>}
      {captchaError && <Alert tone="danger">{captchaError}</Alert>}
      {serverError && <Alert tone="danger">{serverError}</Alert>}

      <Button
        type="submit"
        size="lg"
        isLoading={isSubmitting}
        leadingIcon={<PaperPlaneTilt />}
        className={styles.submit}
      >
        {isSubmitting ? 'Mengirim permintaan' : 'Kirim Permintaan'}
      </Button>
    </form>
  );
}
