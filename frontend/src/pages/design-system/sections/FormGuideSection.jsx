import { useState } from 'react';
import {
  Checkbox,
  FileField,
  Grid,
  SectionHeading,
  Select,
  Stack,
  Textarea,
  TextField,
} from '../../../design-system/index.js';
import { institutionTypeOptions } from '../../../content/inquiryOptions.js';
import styles from '../DesignSystemPage.module.css';

/* Setiap kontrol form dalam state default, petunjuk, error, dan nonaktif. */
export function FormGuideSection() {
  const [sampleFile, setSampleFile] = useState(null);
  const [isAgreed, setIsAgreed] = useState(false);
  const [isErrorSampleChecked, setIsErrorSampleChecked] = useState(false);

  return (
    <section id="form" className={styles.topic} aria-labelledby="judul-form">
      <Stack gap="heading">
        <SectionHeading
          id="judul-form"
          title="Form"
          lead="Label selalu terlihat di atas field, petunjuk dan pesan error di bawahnya dan terhubung lewat aria-describedby. Error muncul setelah tombol kirim ditekan."
        />
        <Grid layout="cards-2">
          <TextField label="Nomor tiket" placeholder="IBB-2611-0001" />
          <TextField label="Kode akses" error="Kode akses wajib diisi." />
          <TextField label="Field opsional" isOptional hint="Petunjuk singkat di bawah field." />
          <TextField label="Nonaktif" value="Tidak bisa diubah" disabled readOnly />
          <Select label="Jenis instansi" placeholder="Pilih jenis instansi" options={institutionTypeOptions} defaultValue="" />
          <Select
            label="Jenis instansi (error)"
            placeholder="Pilih jenis instansi"
            options={institutionTypeOptions}
            defaultValue=""
            error="Pilih jenis instansi."
          />
          <Textarea label="Keterangan kebutuhan" hint="Minimal 80 karakter disarankan." />
          <Textarea label="Keterangan (nonaktif)" disabled defaultValue="Isi tidak bisa diubah." />
          <FileField
            label="Dokumen pendukung"
            isOptional
            hint="PDF, DOC, DOCX, XLS, atau XLSX; maksimal 5 MB."
            file={sampleFile}
            onFileChange={setSampleFile}
          />
          <FileField
            label="Dokumen (nonaktif, error)"
            file={null}
            onFileChange={setSampleFile}
            disabled
            error="Ukuran berkas maksimal 5 MB."
          />
        </Grid>
        <Stack gap="default">
          <Checkbox checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)}>
            Checkbox default (klik seluruh baris untuk mencentang)
          </Checkbox>
          <Checkbox
            checked={isErrorSampleChecked}
            onChange={(event) => setIsErrorSampleChecked(event.target.checked)}
            error={isErrorSampleChecked ? undefined : 'Persetujuan wajib dicentang.'}
          >
            Checkbox error
          </Checkbox>
          <Checkbox checked disabled readOnly>
            Checkbox nonaktif
          </Checkbox>
        </Stack>
      </Stack>
    </section>
  );
}
