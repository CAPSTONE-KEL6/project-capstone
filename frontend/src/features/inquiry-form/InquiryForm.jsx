import { useEffect, useRef, useState } from 'react';
import { PaperPlaneTilt } from '@phosphor-icons/react';
import { useLocation } from 'react-router';
import { Alert, Button, Checkbox, FileField, Select, Textarea, TextField } from '../../design-system/index.js';
import {
  budgetOptions,
  categoryOptions,
  consultationScheduleOptions,
  institutionTypeOptions,
  startTargetOptions,
} from '../../content/inquiryOptions.js';
import { InquirySuccess } from './InquirySuccess.jsx';
import { submitInquiry } from './submitInquiry.js';
import { ATTACHMENT_ACCEPT, INQUIRY_LIMITS, validateAttachment, validateInquiryForm } from './validateInquiryForm.js';
import styles from './InquiryForm.module.css';

const EMPTY_VALUES = {
  nama: '',
  email: '',
  instansi: '',
  jenis: '',
  kategori: '',
  target: '',
  anggaran: '',
  keterangan: '',
  jadwal: '',
  persetujuan: false,
  website: '',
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

    setIsSubmitting(true);
    try {
      setSubmittedTicket({ ...(await submitInquiry(values, attachment)), email: values.email.trim() });
    } catch (error) {
      setServerError(error.message);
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
          label="Nama instansi"
          autoComplete="organization"
          maxLength={INQUIRY_LIMITS.institutionMaxLength}
          {...bindField('instansi')}
        />
        <Select
          label="Jenis instansi"
          placeholder="Pilih jenis instansi"
          options={institutionTypeOptions}
          {...bindField('jenis')}
        />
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
          hint={`PDF, DOC, DOCX, XLS, atau XLSX, maksimal ${INQUIRY_LIMITS.attachmentMaxMegabytes} MB.`}
          accept={ATTACHMENT_ACCEPT}
          file={attachment}
          onFileChange={changeAttachment}
          error={errors.lampiran}
        />
        <Select
          label="Jadwal konsultasi"
          isOptional
          placeholder="Tidak perlu jadwal"
          options={consultationScheduleOptions}
          {...bindField('jadwal')}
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
