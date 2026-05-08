import QRCode from 'qrcode';
import './styles.css';

const form = document.querySelector('#qr-form');
const urlInput = document.querySelector('#url-input');
const errorMessage = document.querySelector('#url-error');
const generatedUrl = document.querySelector('#generated-url');
const canvas = document.querySelector('#qr-canvas');
const emptyState = document.querySelector('#empty-state');
const statusPill = document.querySelector('#status-pill');
const downloadButtons = [...document.querySelectorAll('[data-format]')];

const qrState = {
  normalizedUrl: '',
  svgMarkup: '',
};

const qrOptions = {
  errorCorrectionLevel: 'H',
  margin: 2,
  width: 1024,
  color: {
    dark: '#10151f',
    light: '#ffffff',
  },
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  await generateQr();
});

urlInput.addEventListener('input', () => {
  clearError();

  if (qrState.normalizedUrl && urlInput.value.trim() !== qrState.normalizedUrl) {
    setReadyState(false);
  }
});

downloadButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const { format } = button.dataset;

    try {
      setBusy(button, true);

      if (format === 'svg') {
        downloadSvg();
        return;
      }

      await downloadRaster(format);
    } catch (error) {
      showError(error.message || 'No se pudo exportar el QR. Probá nuevamente.');
    } finally {
      setBusy(button, false);
    }
  });
});

async function generateQr() {
  clearError();

  let normalizedUrl;

  try {
    normalizedUrl = normalizeUrl(urlInput.value);
  } catch (error) {
    showError(error.message);
    setReadyState(false);
    return;
  }

  try {
    await QRCode.toCanvas(canvas, normalizedUrl, qrOptions);
    canvas.removeAttribute('style');
    qrState.normalizedUrl = normalizedUrl;
    qrState.svgMarkup = await QRCode.toString(normalizedUrl, {
      ...qrOptions,
      type: 'svg',
    });

    urlInput.value = normalizedUrl;
    generatedUrl.textContent = `QR generado para: ${normalizedUrl}`;
    setReadyState(true);
  } catch {
    showError('No se pudo generar el QR para esa URL. Revisá el enlace e intentá de nuevo.');
    setReadyState(false);
  }
}

function normalizeUrl(rawValue) {
  const trimmedValue = rawValue.trim();

  if (!trimmedValue) {
    throw new Error('Ingresá o pegá una URL antes de generar el QR.');
  }

  const hasProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmedValue);
  const candidate = hasProtocol ? trimmedValue : `https://${trimmedValue}`;
  let url;

  try {
    url = new URL(candidate);
  } catch {
    throw new Error('La URL no parece válida. Probá con un formato como https://tusitio.com.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Usá una URL web válida que empiece con http:// o https://.');
  }

  if (!url.hostname) {
    throw new Error('La URL no parece tener un dominio válido.');
  }

  return url.href;
}

async function downloadRaster(format) {
  ensureQrIsReady();

  const mimeTypeByFormat = {
    png: 'image/png',
    jpg: 'image/jpeg',
    webp: 'image/webp',
  };
  const mimeType = mimeTypeByFormat[format];

  if (!mimeType) {
    throw new Error('Formato de exportación no soportado.');
  }

  const blob = await canvasToBlob(canvas, mimeType, format === 'jpg' ? 0.95 : 1);

  if (!blob || blob.size === 0) {
    throw new Error(`No se pudo exportar el QR en ${format.toUpperCase()}.`);
  }

  if (blob.type && blob.type !== mimeType) {
    throw new Error(`Tu navegador no soporta exportar el QR en ${format.toUpperCase()}.`);
  }

  triggerDownload(blob, `qr-code.${format}`);
}

function downloadSvg() {
  ensureQrIsReady();

  const blob = new Blob([qrState.svgMarkup], {
    type: 'image/svg+xml;charset=utf-8',
  });

  triggerDownload(blob, 'qr-code.svg');
}

function canvasToBlob(targetCanvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    targetCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }

        reject(new Error('El navegador no pudo convertir el QR a imagen.'));
      },
      mimeType,
      quality,
    );
  });
}

function triggerDownload(blob, fileName) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function ensureQrIsReady() {
  if (!qrState.normalizedUrl) {
    throw new Error('Primero generá un QR válido.');
  }
}

function setReadyState(isReady) {
  canvas.hidden = !isReady;
  emptyState.hidden = isReady;
  statusPill.textContent = isReady ? 'Listo' : 'Pendiente';
  statusPill.classList.toggle('is-ready', isReady);
  downloadButtons.forEach((button) => {
    button.disabled = !isReady;
  });

  if (!isReady) {
    qrState.normalizedUrl = '';
    qrState.svgMarkup = '';
    generatedUrl.textContent = '';
  }
}

function showError(message) {
  errorMessage.textContent = message;
  urlInput.setAttribute('aria-invalid', 'true');
}

function clearError() {
  errorMessage.textContent = '';
  urlInput.removeAttribute('aria-invalid');
}

function setBusy(button, isBusy) {
  button.disabled = isBusy;
  button.dataset.busy = String(isBusy);
}

setReadyState(false);
